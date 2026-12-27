import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { createDocument } from '@mixmark-io/domino';
import { formatDate, interpolate } from '../build/content.js';
import { structuredData } from '../build/metadata.js';
import { validateSite } from '../build/validate.js';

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

  await reject('duplicate SVG id', 'index.html', 'id="wmink-footer"', 'id="wmink-nav"', /duplicate.*wmink-nav/);
  await reject('missing SVG filter', 'index.html', 'url(#wmink-nav)', 'url(#missing)', /missing anchor/);
  await reject('cross-page anchor', 'es/about.html', '</body>', '<a href="index.html#absent"></a></body>', /missing anchor/);
  await reject('broken image candidate', 'index.html', 'srcset="', 'srcset="/missing.png 1w, ', /missing local target/);
  await reject('translation mismatch', 'es/about.html', '</body>', '<section></section></body>', /section count/);
  await reject('wrong canonical', 'index.html', 'rel="canonical" href="', 'rel="canonical" href="/', /wrong canonical/);
  await reject('wrong alternate', 'es/index.html', 'hreflang="en" href="', 'hreflang="en" href="/', /wrong hreflang/);
  await reject('stale FAQ answer', 'es/index.html', 'class="faq-a">', 'class="faq-a">changed ', /FAQ JSON-LD/);
  await reject('invalid JSON-LD', 'index.html', '"@context":', 'invalid:', /invalid JSON-LD/);
  await reject('unintended noindex', 'about.html', '</head>', '<meta name="robots" content="noindex"></head>', /indexing policy/);
  await reject('incorrect sitemap', 'sitemap.xml', '<loc>', '<loc>wrong/', /sitemap.xml/);
  await reject('missing page in Markdown', 'llms-full.txt', '# Page: ', '# Missing: ', /llms-full.txt/);
});
