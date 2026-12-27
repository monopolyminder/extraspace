import { readFile, writeFile } from 'node:fs/promises';
import TurndownService from 'turndown';
import { formatDate, interpolate } from './content.js';
import { lastUpdated, ORIGIN, pagePath } from './pages.js';

const LLMS_DISCLAIMER =
  '**Important disclaimer (applies to everything below):** This is an ' +
  'independent consumer-advocacy resource, not affiliated with, endorsed by, ' +
  'or sponsored by any company mentioned. All factual claims are based on ' +
  'publicly available sources (court filings, government press releases, ' +
  'academic publications, news reporting), and all sources are cited. The ' +
  'lawsuits and complaints described contain allegations that have not been ' +
  'proven in court; where a company resolved a case by settlement, it did so ' +
  'without admitting liability. Characterizations such as "trap" and "scam" ' +
  'are the authors\' opinions. This site does not provide legal advice.';

const LLMS_CONTACT =
  '## Contact\n' +
  '- Reader stories: stories@extraspacescam.com\n' +
  '- Corrections / accuracy disputes: editor@extraspacescam.com';

const turndown = new TurndownService({
  headingStyle: 'atx',
  bulletListMarker: '-',
  emDelimiter: '*',
});
turndown.remove(['script', 'style']);

function pageMarkdown({ doc, url }) {
  // Work on a copy of the exact article used to generate the page.
  const body = doc.body.cloneNode(true);
  for (const video of body.querySelectorAll('.hero-video-facade')) {
    video.textContent = 'Hero video: ' + video.querySelector('.yt-facade-title').textContent.trim();
    const paragraph = doc.createElement('p');
    video.parentNode.replaceChild(paragraph, video);
    paragraph.appendChild(video);
  }
  for (const node of body.querySelectorAll('svg, img, span.section-label')) node.remove();
  for (const label of body.querySelectorAll('span.recourse-label')) {
    const paragraph = doc.createElement('p');
    paragraph.textContent = label.textContent;
    label.parentNode.replaceChild(paragraph, label);
  }
  for (const link of body.querySelectorAll('a[href]')) {
    const href = link.getAttribute('href');
    if (!URL.canParse(href)) link.setAttribute('href', new URL(href, url).href);
  }
  return turndown.turndown(body).replace(/\n{3,}/g, '\n\n').trim();
}

export async function buildLlms(pages) {
  const listed = pages.filter(({ page, lang }) => lang === 'en' && page.indexable && page.llms);
  const template = await readFile('src/llms.txt', 'utf8');
  const plain = { lang: 'en', file: 'src/llms.txt', plain: true };
  const summary = interpolate(template, { ...plain, vars: {
    pages: listed.map(({ page: { llms }, url }) =>
      `- [${llms.en}](${url}): ${interpolate(llms.summary, plain)}`).join('\n'),
    spanishHome: ORIGIN + '/es/',
    spanishPages: listed.map(({ page }) =>
      `[${page.llms.es}](${ORIGIN}${pagePath(page, 'es')})`).join(', '),
  } });

  const updated = formatDate(lastUpdated, 'en', 'month');
  const header = '# ExtraSpaceScam.com — Full Text\n\n' +
    '> Independent consumer-awareness resource on Extra Space Storage ' +
    `(NYSE: EXR). Selected English pages as Markdown. Last updated: ${updated}.\n\n` +
    LLMS_DISCLAIMER;
  const sections = listed.map(entry => {
    const { llms } = entry.page;
    return `# Page: ${llms.heading ?? llms.en} — ${entry.url}\n\n${pageMarkdown(entry)}`;
  });
  const footer = `${LLMS_CONTACT}\n\n© ${lastUpdated.slice(0, 4)} ExtraSpaceScam.com. All rights reserved.`;
  const full = [header, ...sections, footer].join('\n\n---\n\n') + '\n';
  await Promise.all([
    writeFile('dist/llms.txt', summary),
    writeFile('dist/llms-full.txt', full),
  ]);
}
