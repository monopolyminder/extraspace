import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { createDocument } from '@mixmark-io/domino';
import { formatDate, interpolate } from '../build/content.js';
import { structuredData } from '../build/metadata.js';
import { editions } from '../build/pages.js';
import facts from '../src/data/facts.json' with { type: 'json' };
import { validateSite } from '../build/validate.js';

test('the rent illustration is localized and only loads on the homepages', () => {
  for (const { page, lang, file } of editions) {
    const doc = createDocument(readFileSync(join('dist', file), 'utf8'));
    const home = page.slug === 'index';
    assert.equal(doc.querySelectorAll('script[src="/scene.js"][defer]').length, home ? 1 : 0);
    assert.equal(doc.querySelectorAll('.scene').length, home ? 1 : 0);
    if (!home) continue;

    const scene = doc.querySelector('.scene[role="img"]');
    const description = scene.getAttribute('aria-label');
    assert(description.includes(facts.nycOriginalRent) && description.includes(facts.nycIncreasedRent));
    // The marker paths and share images are drawn for this particular example.
    assert.deepEqual([facts.nycOriginalRent, facts.nycIncreasedRent], ['$120', '$320']);
    const words = ['.monthly', '.due', '.auction', '.sold'].map(selector =>
      scene.querySelector(selector + ' text').textContent);
    assert.deepEqual(words, lang === 'es'
      ? ['POR MES', 'PAGO VENCIDO', 'AVISO DE SUBASTA', 'VENDIDO']
      : ['PER MONTH', 'PAST DUE', 'AUCTION NOTICE', 'SOLD']);
    const button = doc.querySelector('button.scene-control[hidden]');
    for (const state of ['pause', 'play', 'replay']) assert(button.getAttribute('data-' + state));
  }
});

test('both editions expose the corresponding social card, story index and reader controls', () => {
  for (const { page, lang, file } of editions) {
    const doc = createDocument(readFileSync(join('dist', file), 'utf8'));
    const main = doc.querySelector('main');
    assert.equal(doc.querySelector('.skip').getAttribute('href'), '#' + main.id);
    assert.equal(doc.querySelector('.nav-toggle').getAttribute('aria-controls'), doc.querySelector('.nav-links').id);
    for (const selector of ['.nav-logo', '.footer-title']) {
      const logo = doc.querySelector(selector);
      assert.equal(logo.querySelector('.site-wordmark-strike').textContent, 'Storage');
      assert.equal(logo.querySelector('.wm-fallback').textContent, 'Scam');
      assert.equal(logo.querySelectorAll('.wm-hand path').length, 4);
    }
    const image = doc.querySelector('meta[property="og:image"]').content;
    assert(image.endsWith('/img/share-' + lang + '.jpg'));
    assert.equal(doc.querySelector('meta[name="twitter:image"]').content, image);

    if (page.slug === 'stories') {
      const links = [...main.querySelectorAll('.story-index a')];
      const stories = [...main.querySelectorAll('.story-file')];
      assert(stories.length);
      assert.deepEqual(links.map(a => [a.getAttribute('href'), a.textContent]),
        stories.map(article => ['#' + article.id, article.querySelector('h2').textContent.trim()]));
    }
    if (page.slug === 'index') {
      assert.equal(main.querySelector('#original').getAttribute('value'), facts.nycOriginalRent);
      assert.equal(main.querySelector('#current').getAttribute('value'), facts.nycIncreasedRent);
      assert.equal(main.querySelector('.comparison output').getAttribute('for'), 'original current');
      assert.equal(main.querySelectorAll('.complaint-grid a').length, 3);
      assert.equal(doc.querySelectorAll('iframe').length, 0);
      const video = main.querySelector('#heroVideoTrigger');
      assert.equal(new URL(video.getAttribute('href')).searchParams.get('v'), video.getAttribute('data-yt-id'));
    }
  }
});

test('FAQ schema preserves inline text and escapes closing script tags', () => {
  const doc = createDocument(`<details class="faq-item">
    <summary class="faq-q">A &amp; B?</summary>
    <div class="faq-a">A <a href="/">link</a> and <strong>&lt;/script&gt;</strong>.</div>
  </details>`);
  const html = structuredData({ page: { faq: true }, lang: 'es', file: 'sample' }, '', doc);
  const data = JSON.parse(createDocument(html).querySelector('script').textContent);
  assert.equal(data.inLanguage, 'es');
  assert.equal(data.mainEntity[0].name, 'A & B?');
  assert.equal(data.mainEntity[0].acceptedAnswer.text, 'A link and </script>.');
  doc.querySelector('.faq-a').textContent = ' ';
  assert.throws(() => structuredData({ page: { faq: true }, file: 'sample' }, '', doc), /incomplete FAQ/);
});

test('shared values use the page language and fail on unknown keys or invalid dates', () => {
  assert.equal(formatDate('2026-03-01', 'es'), '1 de marzo de 2026');
  assert.equal(formatDate('2026-03-01', 'en'), 'March 1, 2026');
  assert.throws(() => formatDate('2026-02-29', 'es'), /Invalid ISO date/);
  const render = (key, lang) => interpolate(key, { file: 'sample', lang });
  assert.notEqual(render('{{cite.reportFraud}}', 'en'), render('{{cite.reportFraud}}', 'es'));
  assert.throws(() => render('{{fact.unknown}}', 'en'), /sample: unknown/);
  assert.throws(() => render('{{cite.unknown}}', 'es'), /sample: unknown/);
});

test('a broken build fails validation before publication', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'site-check-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  cpSync('dist', dir, { recursive: true });
  validateSite(dir);

  // Mutate one file per case and restore the fixture for the next check.
  async function reject(name, file, pattern, replacement, expected) {
    await t.test(name, () => {
      const path = join(dir, file);
      const html = readFileSync(path, 'utf8');
      const changed = html.replace(pattern, replacement);
      assert.notEqual(changed, html, 'expected fixture markup');
      writeFileSync(path, changed);
      try {
        assert.throws(() => validateSite(dir), expected);
      } finally {
        writeFileSync(path, html);
      }
    });
  }

  await reject('duplicate id', 'index.html', 'id="main"', 'id="top"', /duplicate.*top/);
  await reject('missing SVG filter', 'index.html', 'url(#wmink-nav)', 'url(#missing)', /missing anchor/);
  await reject('missing shutter mask', 'index.html', 'url(#doorway)', 'url(#missing)', /missing anchor/);
  await reject('cross-page anchor', 'es/about.html', '</body>', '<a href="index.html#absent"></a></body>', /missing anchor/);
  await reject('broken image candidate', 'index.html', 'srcset="', 'srcset="/missing.png 1w, ', /missing local target/);
  await reject('broken social image', 'es/index.html', '/img/share-es.jpg', '/img/absent.jpg', /missing local target/);
  await reject('translation mismatch', 'es/about.html', '</body>', '<section></section></body>', /section count/);
  await reject('wrong canonical', 'index.html', 'rel="canonical" href="', 'rel="canonical" href="/', /wrong canonical/);
  await reject('wrong alternate', 'es/index.html', 'hreflang="en" href="', 'hreflang="en" href="/', /wrong hreflang/);
  await reject('stale FAQ answer', 'es/index.html', 'class="faq-a">', 'class="faq-a">changed ', /FAQ JSON-LD/);
  await reject('invalid JSON-LD', 'index.html', '"@context":', 'invalid:', /invalid JSON-LD/);
  await reject('unintended noindex', 'about.html', '</head>', '<meta name="robots" content="noindex"></head>', /indexing policy/);
  await reject('incorrect sitemap', 'sitemap.xml', '<loc>', '<loc>wrong/', /sitemap.xml/);
  await reject('missing page in Markdown', 'llms-full.txt', '# Page: ', '# Missing: ', /llms-full.txt/);
});
