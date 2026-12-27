import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createDocument } from '@mixmark-io/domino';
import { formatDate } from './content.js';
import { faqEntries, sitemap } from './metadata.js';
import { editions, LANGS, ORIGIN, pagePath } from './pages.js';

function validateMetadata({ doc, page, lang, url, file }) {
  function one(selector) {
    const matches = doc.querySelectorAll(selector);
    assert.equal(matches.length, 1, `${file}: expected one ${selector}`);
    return matches[0];
  }
  assert.equal(doc.documentElement.lang, lang, `${file}: wrong document language`);
  assert(doc.title && one('h1').textContent.trim(), `${file}: missing page title or heading`);
  const description = one('meta[name="description"]').content;
  assert(description, `${file}: empty description`);
  assert.equal(one('link[rel="canonical"]').getAttribute('href'), url, `${file}: wrong canonical`);
  assert.equal(one('meta[property="og:url"]').content, url, `${file}: wrong social URL`);
  assert.equal(doc.querySelectorAll('link[rel="alternate"]').length, LANGS.length + 1, `${file}: alternate count`);
  for (const code of [...LANGS, 'x-default']) {
    const target = pagePath(page, code === 'x-default' ? 'en' : code);
    const link = one(`link[rel="alternate"][hreflang="${code}"]`);
    assert.equal(link.getAttribute('href'), ORIGIN + target, `${file}: wrong hreflang ${code}`);
  }
  const other = lang === 'en' ? 'es' : 'en';
  const swap = one(`.lang-switch[data-lang="${other}"][hreflang="${other}"]`);
  assert.equal(swap.getAttribute('href'), pagePath(page, other), `${file}: wrong language switch`);
  const robots = [...doc.querySelectorAll('meta[name="robots"]')].map(tag => tag.content);
  assert.deepEqual(robots, page.indexable ? [] : ['noindex'], `${file}: indexing policy mismatch`);
  assert(page.indexable || !page.llms, `${file}: noindex page configured for text export`);
  formatDate(page.modified, lang);

  const scripts = [...doc.querySelectorAll('script[type="application/ld+json"]')];
  const types = new Set([page.published && 'WebPage', page.faq && 'FAQPage'].filter(Boolean));
  for (const script of scripts) {
    let entry;
    try {
      entry = JSON.parse(script.textContent);
    } catch (error) {
      throw new Error(`${file}: invalid JSON-LD: ${error.message}`);
    }
    assert.equal(entry?.['@context'], 'https://schema.org', `${file}: missing schema context`);
    assert.equal(entry.inLanguage, lang, `${file}: wrong JSON-LD language`);
    assert(types.delete(entry['@type']), `${file}: unexpected or repeated JSON-LD type`);
    if (entry['@type'] === 'FAQPage') {
      assert.deepEqual(entry.mainEntity, faqEntries(doc, file), `${file}: FAQ JSON-LD differs from visible answers`);
    } else {
      assert.equal(entry.url, url, `${file}: wrong WebPage URL`);
      assert.equal(entry.description, description, `${file}: wrong WebPage description`);
      assert.equal(entry.dateModified, page.modified, `${file}: wrong modification date`);
      assert.equal(entry.datePublished, page.published, `${file}: wrong publication date`);
    }
  }
  assert(!types.size, `${file}: missing JSON-LD for ${[...types].join(', ')}`);
}

function references(doc) {
  const links = [];
  for (const meta of doc.querySelectorAll('meta[property="og:image"], meta[name="twitter:image"]')) {
    links.push(meta.content);
  }
  for (const attr of ['href', 'src']) {
    for (const node of doc.querySelectorAll(`[${attr}]`)) links.push(node.getAttribute(attr));
  }
  for (const img of doc.querySelectorAll('[srcset]')) {
    for (const option of img.getAttribute('srcset').split(',')) links.push(option.trim().split(/\s+/)[0]);
  }
  const styles = Array.from(doc.querySelectorAll('style'), node => node.textContent);
  for (const attr of ['style', 'filter', 'fill', 'stroke', 'clip-path']) {
    for (const node of doc.querySelectorAll(`[${attr}]`)) styles.push(node.getAttribute(attr));
  }
  for (const css of styles) {
    // Consume a whole quoted data URL, including any SVG-local url(#filter).
    for (const [, dq, sq, bare] of css.matchAll(/url\("([^"]*)"\)|url\('([^']*)'\)|url\(([^)]*)\)/g)) {
      links.push(dq ?? sq ?? bare);
    }
  }
  return links;
}

export function validateSite(dir = 'dist') {
  const read = file => readFileSync(join(dir, file), 'utf8');
  const files = new Set(readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile())
    .map(entry => relative(dir, join(entry.parentPath, entry.name)).replaceAll(sep, '/')));
  const expected = editions.map(entry => entry.file).sort();
  const sources = readdirSync('src', { recursive: true }).map(file => file.replaceAll(sep, '/'))
    .filter(file => file.endsWith('.html') && !file.startsWith('partials/'));
  assert.deepEqual(sources.sort(), expected, 'Source pages differ from the page registry');
  assert.deepEqual([...files].filter(file => file.endsWith('.html')).sort(), expected, 'Missing or unexpected output pages');

  const docs = new Map();
  for (const edition of editions) {
    const { file } = edition;
    const html = read(file);
    assert(!/\{\{|<!--\s*include\b/.test(html), `${file}: unresolved template directive`);
    const doc = createDocument(html);
    const ids = new Set();
    for (const element of doc.querySelectorAll('[id]')) {
      const id = element.getAttribute('id');
      assert(id && !ids.has(id), `${file}: duplicate or empty id "${id}"`);
      ids.add(id);
    }
    validateMetadata({ ...edition, doc });
    docs.set(file, { doc, ids });
  }

  let count = 0;
  for (const { file, page, lang, url } of editions) {
    const { doc, ids } = docs.get(file);
    if (lang !== 'en') {
      const original = docs.get(page.slug + '.html');
      assert.deepEqual(ids, original.ids, `${file}: IDs differ from English`);
      for (const selector of ['section', 'article', '.faq-item']) {
        assert.equal(doc.querySelectorAll(selector).length, original.doc.querySelectorAll(selector).length,
          `${file}: ${selector} count differs from English`);
      }
    }
    for (const ref of references(doc)) {
      assert(ref.trim(), `${file}: empty URL`);
      const link = new URL(ref, url);
      if (link.origin !== ORIGIN) continue;
      const path = decodeURIComponent(link.pathname.slice(1));
      const target = link.pathname.endsWith('/') ? path + 'index.html' : path;
      assert(files.has(target), `${file}: missing local target ${ref}`);
      if (link.hash && docs.has(target)) {
        const id = decodeURIComponent(link.hash.slice(1));
        assert(docs.get(target).ids.has(id), `${file}: missing anchor ${ref}`);
      }
      count++;
    }
  }

  const xml = read('sitemap.xml');
  assert(xml === sitemap(), 'sitemap.xml differs from page metadata');
  const locations = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
  assert.deepEqual(locations, editions.filter(e => e.page.indexable).map(e => e.url), 'Sitemap indexing mismatch');
  assert(read('robots.txt').includes(`Sitemap: ${ORIGIN}/sitemap.xml`), 'Missing sitemap in robots.txt');
  const summary = read('llms.txt');
  const full = read('llms-full.txt');
  assert(!summary.includes('{{') && !full.includes('{{'), 'Unresolved placeholder in text export');
  const listed = editions.filter(e => e.page.llms);
  const links = [...summary.matchAll(/\]\(([^)]+)\)/g)].map(m => m[1]).filter(href => href.startsWith(ORIGIN + '/'));
  assert.deepEqual(links, listed.map(e => e.url), 'llms.txt page list differs from registry');
  const headings = [...full.matchAll(/^# Page: .* — (https?:\/\/\S+)$/gm)].map(m => m[1]);
  assert.deepEqual(headings, listed.filter(e => e.lang === 'en').map(e => e.url), 'llms-full.txt differs from registry');
  return `Checked ${docs.size} pages, ${count} local references and ${locations.length} sitemap entries.`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(validateSite());
}
