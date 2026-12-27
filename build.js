// Static site build. Keep all generated files in dist/ and src/ read-only.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { buildAssets, buildCss } from './build/assets.js';
import { interpolate } from './build/content.js';
import { buildLlms } from './build/llms.js';
import { sitemap } from './build/metadata.js';
import { editions, LANGS, ORIGIN } from './build/pages.js';
import { renderPage } from './build/render.js';

const css = await buildCss();
const pages = editions.map(edition => renderPage(edition, css));
const robots = interpolate(await readFile('src/robots.txt', 'utf8'), {
  file: 'src/robots.txt', vars: { origin: ORIGIN }, plain: true,
});

await rm('dist', { recursive: true, force: true });
await Promise.all(LANGS.map(lang => mkdir(lang === 'en' ? 'dist' : 'dist/' + lang, { recursive: true })));
await Promise.all([
  ...pages.map(({ file, html }) => writeFile(`dist/${file}`, html)),
  buildAssets(),
  buildLlms(pages),
  writeFile('dist/robots.txt', robots),
  writeFile('dist/sitemap.xml', sitemap()),
]);
console.log(`Built ${pages.length} pages (${LANGS.join(', ')}) → dist/`);
