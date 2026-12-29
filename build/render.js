import { readFileSync } from 'node:fs';
import { createDocument } from '@mixmark-io/domino';
import { officeDirectory } from './complaints.js';
import { formatDate, interpolate } from './content.js';
import { renderMetadata, structuredData } from './metadata.js';
import { lastUpdated, pagePath } from './pages.js';

const partial = name => readFileSync(`src/partials/${name}.html`, 'utf8').trimEnd();
const layout = partial('layout');
const wordmark = partial('wordmark');

// Derive the table of contents from the published accounts in this edition.
function fillStoryIndex(doc) {
  const index = doc.querySelector('.story-index ol');
  for (const story of doc.querySelectorAll('.story-file')) {
    const item = doc.createElement('li');
    const link = doc.createElement('a');
    link.setAttribute('href', '#' + story.id);
    link.textContent = story.querySelector('h2').textContent.trim();
    item.appendChild(link);
    index.appendChild(item);
  }
}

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
    langHref: pagePath(page, lang === 'en' ? 'es' : 'en'),
    logoHref: home ? '#top' : 'index.html',
    homePrefix: home ? '' : 'index.html',
    hiwAttr: how ? current : '',
    storiesAttr: page.slug === 'stories' ? current : '',
    sourcesAttr: page.slug === 'sources' ? current : '',
    aboutAttr: page.slug === 'about' ? current : '',
  });
  const footer = render(partial(prefix + 'footer'), {
    wordmark: render(wordmark, { filterId: 'wmink-footer' }),
    updated: formatDate(lastUpdated, lang, 'month'),
  });

  // Only article content goes into the structured data and text export.
  const heroScene = home ? render(partial('scene'), lang === 'es'
    ? {
      rateHeading: 'TARIFA ESPECIAL EN LÍNEA', perMonth: '/mes', rentToday: 'RENTE HOY',
      postcardLine1: 'AVISO DE AUMENTO', postcardLine2: 'DE RENTA',
      monthlyRent: 'RENTA MENSUAL', paid: 'PAGADO', unpaid: 'IMPAGO',
      playAnimation: 'Reproducir la animación desde el inicio',
      late: 'PAGO VENCIDO', auction: 'AVISO DE SUBASTA', sold: 'VENDIDO',
    }
    : {
      rateHeading: 'SPECIAL ONLINE RATE', perMonth: '/mo', rentToday: 'RENT TODAY',
      postcardLine1: 'RENT INCREASE', postcardLine2: 'NOTICE',
      monthlyRent: 'MONTHLY RENT', paid: 'PAID', unpaid: 'UNPAID',
      playAnimation: 'Play the animation from the start',
      late: 'PAST DUE', auction: 'AUCTION NOTICE', sold: 'SOLD',
    }
  ) : '';
  const filingGuide = home ? render(partial(prefix + 'complaints'), { offices: officeDirectory(lang) }) : '';
  const parts = render(source, {
    heroScene, filingGuide, pageUpdated: formatDate(page.modified, lang, 'month'),
  }).split('<!-- include nav -->');
  if (parts.length !== 2) throw new Error(`${file}: expected one navigation include`);
  const doc = createDocument(parts[1]);
  if (page.slug === 'stories') {
    fillStoryIndex(doc);
    parts[1] = doc.body.innerHTML;
  }
  const { metadata, description } = renderMetadata(edition);
  const html = render(layout, {
    lang, css, metadata, structuredData: structuredData(edition, description, doc),
    body: parts[0] + nav + '\n<main id="main">' + parts[1] + '\n</main>', footer,
  }) + '\n';
  if (/<!--\s*include\b|\{\{/.test(html)) throw new Error(`${file}: unresolved template directive`);
  return { ...edition, html, doc };
}
