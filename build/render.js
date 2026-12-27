import { readFileSync } from 'node:fs';
import { createDocument } from '@mixmark-io/domino';
import { formatDate, interpolate } from './content.js';
import { renderMetadata, structuredData } from './metadata.js';
import { lastUpdated, pagePath } from './pages.js';

const partial = name => readFileSync(`src/partials/${name}.html`, 'utf8').trimEnd();
const layout = partial('layout');
const wordmark = partial('wordmark');

export function renderPage(edition, css) {
  const { page, lang, file } = edition;
  const source = readFileSync(`src/${file}`, 'utf8').trimEnd();
  const prefix = lang === 'en' ? '' : lang + '/';
  const render = (template, vars) => interpolate(template, { lang, file, vars });

  const home = page.slug === 'index';
  const how = page.slug === 'how-it-works';
  const current = ' aria-current="page"';
  const nav = render(partial(prefix + 'nav'), {
    wordmark: render(wordmark, { filterId: 'wmink-nav' }),
    logoHref: home ? '#top' : 'index.html',
    homePrefix: home ? '' : 'index.html',
    hiwPrefix: how ? '' : 'how-it-works.html',
    hiwClass: how ? ' nav-dropdown--current' : '',
    hiwAttr: how ? current : '',
    aboutAttr: page.slug === 'about' ? current : '',
  });
  const footer = render(partial(prefix + 'footer'), {
    wordmark: render(wordmark, { filterId: 'wmink-footer' }),
    updated: formatDate(lastUpdated, lang, 'month'),
    langHref: pagePath(page, lang === 'en' ? 'es' : 'en'),
  });

  // Keep the optional section rail before the nav and out of the text export.
  const parts = render(source).split('<!-- include nav -->');
  if (parts.length !== 2) throw new Error(`${file}: expected one navigation include`);
  const doc = createDocument(parts[1]);
  const { metadata, description } = renderMetadata(edition);
  const html = render(layout, {
    lang, css, metadata, structuredData: structuredData(edition, description, doc),
    body: parts.join(nav), footer,
  }) + '\n';
  if (/<!--\s*include\b|\{\{/.test(html)) throw new Error(`${file}: unresolved template directive`);
  return { ...edition, html, doc };
}
