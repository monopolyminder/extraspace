import { escapeHtml, interpolate } from './content.js';
import { LANGS, ORIGIN, editions, pagePath } from './pages.js';

export function renderMetadata(edition) {
  const { page, lang, url } = edition;
  const meta = page[lang];
  const text = value => interpolate(value, { ...edition, plain: true });
  const title = escapeHtml(text(meta.title));
  const description = text(meta.description);
  const socialTitle = meta.socialTitle ? escapeHtml(text(meta.socialTitle)) : title;
  const social = escapeHtml(text(meta.socialDescription));
  const twitter = meta.twitterDescription ? escapeHtml(text(meta.twitterDescription)) : social;
  const image = ORIGIN + '/img/share-' + lang + '.jpg';
  const imageAlt = lang === 'es'
    ? 'No es una bodega. Es una trampa. ExtraSpaceScam.com'
    : 'It’s not a storage unit. It’s a trap. ExtraSpaceScam.com';
  const metadata = [
    `<meta name="description" content="${escapeHtml(description)}">`,
    !page.indexable && '<meta name="robots" content="noindex">',
    `<meta property="og:title" content="${socialTitle}">`,
    `<meta property="og:description" content="${social}">`,
    '<meta property="og:type" content="website">',
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${image}">`,
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    `<meta property="og:image:alt" content="${imageAlt}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${socialTitle}">`,
    `<meta name="twitter:description" content="${twitter}">`,
    `<meta name="twitter:image" content="${image}">`,
    `<meta name="twitter:image:alt" content="${imageAlt}">`,
    `<link rel="canonical" href="${url}">`,
    ...[...LANGS, 'x-default'].map(code => {
      const target = pagePath(page, code === 'x-default' ? 'en' : code);
      return `<link rel="alternate" hreflang="${code}" href="${ORIGIN}${target}">`;
    }),
    `<title>${title}</title>`,
  ].filter(Boolean).join('\n  ');
  return { metadata, description };
}

export function faqEntries(doc, file) {
  const text = node => node?.textContent.replace(/\s+/g, ' ').trim();
  const items = [...doc.querySelectorAll('.faq-item')];
  if (!items.length) throw new Error(`${file}: missing FAQ items`);
  return items.map((item, index) => {
    const name = text(item.querySelector('.faq-q'));
    const answer = text(item.querySelector('.faq-a'));
    if (!name || !answer) throw new Error(`${file}: incomplete FAQ item ${index + 1}`);
    return { '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text: answer } };
  });
}

export function structuredData({ page, lang, url, file }, description, doc) {
  const entries = [];
  if (page.published) {
    entries.push({
      '@type': 'WebPage', name: 'ExtraSpaceScam.com', url, description,
      datePublished: page.published, dateModified: page.modified,
      publisher: { '@type': 'Organization', name: 'ExtraSpaceScam.com', url: ORIGIN },
      about: { '@type': 'Organization', name: 'Extra Space Storage', url: 'https://www.extraspace.com' },
    });
  }
  if (page.faq) entries.push({ '@type': 'FAQPage', mainEntity: faqEntries(doc, file) });
  return entries.map(entry => {
    const json = JSON.stringify({ '@context': 'https://schema.org', inLanguage: lang, ...entry }, null, 2);
    // A literal closing script tag inside an answer must remain text.
    return `<script type="application/ld+json">\n${json.replaceAll('<', '\\u003c')}\n  </script>`;
  }).join('\n  ');
}

export function sitemap() {
  const entries = editions.filter(({ page }) => page.indexable).map(({ page, lang, url }) => `  <url>
    <loc>${url}</loc>
    <lastmod>${page.modified}</lastmod>
    <changefreq>${page.changefreq ?? 'monthly'}</changefreq>
    <priority>${page.priority[lang].toFixed(1)}</priority>
  </url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join('\n')}
</urlset>
`;
}
