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

    const scene = doc.querySelector('.scene[role="group"]');
    const description = scene.getAttribute('aria-label');
    assert.deepEqual(description.match(/\$\d+/g), [
      facts.nycOriginalRent, facts.nycIncreasedRent, facts.nycOriginalRent,
    ]);
    // The marker paths and share images are drawn for this particular example.
    assert.deepEqual([facts.nycOriginalRent, facts.nycIncreasedRent], ['$120', '$320']);
    assert.match(description, lang === 'es' ? /osito de peluche.*bolsa de basura/ : /teddy bear.*trash bag/);
    const caption = doc.querySelector('.hero-art figcaption > span');
    const title = lang === 'es' ? 'MANUAL DE EXTRA SPACE' : 'EXTRA SPACE PLAYBOOK';
    assert.equal(caption.querySelector('strong').textContent, title);
    assert.equal(caption.querySelector('span').textContent, title + (lang === 'es' ? ' Ilustrado' : ' Illustrated'));
    const source = caption.querySelector('a');
    assert.equal(source.textContent, lang === 'es' ? 'Demanda de NYC' : 'NYC complaint');
    assert(source.getAttribute('href').endsWith('#page=17'));
    // The four moving loads and five pen strokes each have an individual cue.
    assert.equal(scene.querySelectorAll('.cargo .stack').length, 4);
    assert.equal(scene.querySelectorAll('.increase .digit').length, 5);
    assert(scene.querySelector('.increase .heading-strike[pathLength="1"]'));
    const mail = scene.querySelector('.mail[opacity="0"][aria-hidden="true"][pointer-events="none"]');
    assert(!mail.closest('.roller'));
    assert.equal(mail.querySelectorAll('.mailbox use[href="#envelope"]').length, 1);
    // Keep the loose notice in front of the mailbox and between the fingers and thumb.
    assert(mail.querySelector('.mailbox ~ .toss-hand ~ .postcard ~ .toss-thumb'));
    assert.equal([...mail.querySelectorAll('.postcard text')].map(line => line.textContent).join(' '),
      lang === 'es' ? 'AVISO DE AUMENTO DE RENTA' : 'RENT INCREASE NOTICE');
    assert.match(description, lang === 'es'
      ? /última caja.*candado.*marcador rojo.*garabatos.*postal sin sello.*sobre.*buzón.*tacha el precio.*lanza.*al suelo/
      : /last box.*locks the unit.*red marker.*scribbles.*unstamped.*postcard.*envelope.*mailbox.*crosses out the price.*tosses.*ground/);
    // Both shots use the same prop drawings on either side of the door clip.
    const sorting = scene.querySelector('.sorting[opacity="0"][aria-hidden="true"]');
    assert(!sorting.closest('.roller'));
    // The winning bidder's suit and hand carry through every pickup.
    for (const sleeve of ['lower-sleeve', 'bidder-arm']) {
      assert(scene.querySelector(`#${sleeve} use[href="#suit-buttons"]`));
    }
    for (const [reach, fromRight] of [
      ['take-camera', false], ['take-toolbox', true], ['tip-hand', false], ['last-grab', true],
    ]) {
      const hand = sorting.querySelector('.' + reach);
      for (const part of ['bidder-arm', 'fingers']) {
        const drawing = hand.querySelector(`use[href="#${part}"]`);
        assert(drawing);
        assert.equal(Boolean(drawing.closest('[transform="scale(-1 1)"]')), fromRight, reach + ' ' + part);
      }
    }
    for (const id of ['camera', 'toolbox', 'framed-photo', 'open-carton', 'box-toy']) {
      assert(scene.querySelector(`.cargo .stack use[href="#${id}"]`));
      assert(sorting.querySelector(`use[href="#${id}"]`));
    }
    assert(scene.querySelector('#box-toy use[href="#bear"]'));
    assert(scene.querySelector('#loose-bear use[href="#bear"]'));
    assert.equal(sorting.querySelectorAll('.bag').length, 2);
    assert.equal(sorting.querySelectorAll('.bag .bag-mouth').length, 2);
    assert(sorting.querySelector('.bag .bag-knot[href="#tied-neck"]'));
    assert(scene.querySelector('.curtain .posted-notices .due'));
    assert(scene.querySelector('.curtain .posted-notices .auction'));
    // The full-width stamp stays on the shutter when the auction sheet resizes.
    const stamp = scene.querySelector('.curtain .posted-notices > .auction-sheet + .sale-stamp[aria-hidden="true"]');
    assert(stamp.querySelector('.sold[opacity="0"]'));
    assert(stamp.querySelector('.flecks[opacity="0"]'));
    const crowd = scene.querySelector('.crowd[opacity="0"][aria-hidden="true"]');
    assert(!crowd.closest('.roller'));
    assert.equal(crowd.querySelectorAll('.bidder use[href="#bidder-backs"]').length, 4);
    assert.deepEqual([...crowd.querySelectorAll('.bid .elbow .wrist text')].map(node => node.textContent),
      ['42', '08']);
    assert.match(description, lang === 'es'
      ? /postores.*Dos levantan sus paletas numeradas.*VENDIDO.*puerta/
      : /bidders.*Two raise numbered paddles.*SOLD.*across the door/);
    assert(!scene.querySelector('.curtain .bolt'));
    assert(scene.querySelector('.hasp[opacity="0"] .bolt'));
    // Without JavaScript, the background and handwritten increase are visible.
    assert.equal(scene.querySelector('.roller').getAttribute('opacity'), '0');
    assert.equal(scene.querySelector('.monthly').getAttribute('visibility'), 'hidden');
    const offer = Array.from(scene.querySelectorAll('.offer text'), node => node.textContent);
    assert.deepEqual(offer, lang === 'es'
      ? ['TARIFA ESPECIAL EN LÍNEA', facts.nycOriginalRent, '/mes', 'RENTE HOY']
      : ['SPECIAL ONLINE RATE', facts.nycOriginalRent, '/mo', 'RENT TODAY']);
    assert(!scene.querySelector('.price use[href="#tape"]'));
    const strip = scene.querySelector('.monthly .rent-today');
    assert.equal(strip.getAttribute('aria-label'), lang === 'es'
      ? 'RENTE HOY. Reproducir la animación desde el inicio'
      : 'RENT TODAY. Play the animation from the start');
    assert(!strip.closest('[aria-hidden="true"]'));
    const words = ['.due', '.auction', '.sold'].map(selector =>
      scene.querySelector(selector + ' text').textContent);
    assert.deepEqual(words, lang === 'es'
      ? ['PAGO VENCIDO', 'AVISO DE SUBASTA', 'VENDIDO']
      : ['PAST DUE', 'AUCTION NOTICE', 'SOLD']);
    const button = doc.querySelector('button.scene-control[hidden]');
    assert.equal(button.getAttribute('data-begin'), lang === 'es' ? 'Iniciar mudanza' : 'Move in');
    assert(button.querySelector('path.play'));
    for (const state of ['pause', 'play']) assert(button.getAttribute('data-' + state));
  }
});

test('the six-stage renter journey ends with the original offer on an empty unit', () => {
  for (const { page, lang, file } of editions) {
    if (page.slug !== 'index') continue;
    const doc = createDocument(readFileSync(join('dist', file), 'utf8'));
    const art = doc.querySelector('.hero-art');
    const stages = [...art.querySelectorAll('.scene-journey li span')].map(label => label.textContent);
    assert.deepEqual(stages, lang === 'es' ? [
      'Anuncian una tarifa «mensual» baja', 'Le suben la tarifa enseguida', 'Intenta mantenerse al día',
      'Le bloquean el acceso', 'Subastan sus pertenencias', 'Atraen a la próxima víctima',
    ] : [
      'They advertise a low “monthly” rate', 'They raise your rate fast', 'You try to keep up',
      'They lock you out', 'They auction off your belongings', 'They lure in the next victim',
    ]);
    // All the belongings are in the move-in stacks that the auction clears.
    for (const carton of art.querySelectorAll('.interior use[href="#carton"]')) {
      assert(carton.closest('.cargo .stack'));
    }
    const money = art.querySelector('.rent-money[opacity="0"][aria-hidden="true"][pointer-events="none"]');
    assert(!money.closest('.roller'));
    assert.equal(money.querySelectorAll('.rent-wallet .banknote[href="#rent-note"]').length, 3);
    assert.equal(money.querySelector('.penny[opacity="0"] .coin-face text').textContent, '1¢');
    const ledger = art.querySelector('.posted-notices .ledger[opacity="0"]');
    assert.equal(art.querySelector('#payment-amount').textContent, facts.nycIncreasedRent);
    assert.equal(ledger.querySelectorAll('.payment use[href="#payment-amount"]').length, 4);
    assert.deepEqual([...ledger.querySelectorAll('.payment-stamp[opacity="0"]')].map(mark => mark.getAttribute('href')),
      ['#paid-mark', '#paid-mark', '#paid-mark', '#unpaid-mark']);
    assert.deepEqual(['#paid-mark', '#unpaid-mark'].map(selector =>
      art.querySelector(selector + ' text').textContent), lang === 'es'
      ? ['PAGADO', 'IMPAGO'] : ['PAID', 'UNPAID']);
    assert.match(art.querySelector('.scene').getAttribute('aria-label'), lang === 'es'
      ? /tres meses.*billete.*cartera.*PAGADO.*centavo.*IMPAGO.*pago vencido.*candado rojo.*subasta.*unidad queda vacía.*anuncio/
      : /three months.*bill.*wallet.*PAID.*penny.*UNPAID.*past-due notice.*red padlock.*auction.*unit stands empty.*offer returns/);
  }
});

test('both editions expose the corresponding social card, story index and reader controls', () => {
  for (const { page, lang, file } of editions) {
    const doc = createDocument(readFileSync(join('dist', file), 'utf8'));
    const main = doc.querySelector('main');
    assert.equal(doc.querySelector('.skip').getAttribute('href'), '#' + main.id);
    assert.equal(doc.querySelector('.nav-toggle').getAttribute('aria-controls'), doc.querySelector('.nav-links').id);
    assert.deepEqual(Array.from(doc.querySelectorAll('.nav-links a'), a => a.textContent), lang === 'es'
      ? ['Cómo funciona', 'Preguntas', 'Historias', 'Fuentes', 'Acerca de']
      : ['How it works', 'FAQ', 'Stories', 'Sources', 'About']);
    const sources = doc.querySelector('.nav-links a[href="sources.html"]');
    assert.equal(sources.getAttribute('aria-current'), page.slug === 'sources' ? 'page' : null);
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
      const actions = [...main.querySelectorAll('.hero-ctas a')];
      assert.deepEqual(actions.map(a => a.getAttribute('href')), ['#lawsuits', '#filing']);
      assert(main.querySelector('.record a[href="#lawsuits"]'));
      const caseLinks = [...main.querySelectorAll('#lawsuits .case-links a')];
      assert.deepEqual(caseLinks.map(a => a.getAttribute('href')), ['sources.html#sources', 'how-it-works.html']);
      assert(caseLinks.every(a => !a.closest('details')));
      assert.deepEqual(actions.map(a => a.textContent.trim()), lang === 'es'
        ? ['Ver las pruebas', 'Presentar una queja']
        : ['See the evidence', 'File a complaint']);
      assert(main.querySelector('#' + actions[1].getAttribute('aria-describedby'))?.textContent.trim());
      assert.equal(main.querySelector('#original').getAttribute('value'), facts.nycOriginalRent);
      assert.equal(main.querySelector('#current').getAttribute('value'), facts.nycIncreasedRent);
      assert.equal(main.querySelector('.comparison output').getAttribute('for'), 'original current');
      const filingLinks = [...main.querySelectorAll('.complaint-grid a')];
      assert.deepEqual(filingLinks.map(a => a.getAttribute('href')),
        ['reportFraud', 'bbbComplaints'].map(key =>
          interpolate('{{cite.' + key + '}}', { lang, file, plain: true })));
      assert(main.querySelector('.faq-a a[href="#filing"]'));
      assert(main.querySelector('#calculator a[href="#filing"]'));
      assert.equal(main.querySelector('#filing .filing-hint a').getAttribute('href'),
        interpolate('{{cite.consumerOffices}}', { lang, file, plain: true }));
      assert.equal(doc.querySelectorAll('iframe').length, 0);
      const video = main.querySelector('#lawsuits #heroVideoTrigger');
      assert.equal(new URL(video.getAttribute('href')).searchParams.get('v'), video.getAttribute('data-yt-id'));
    }
  }
});

test('How It Works keeps topic links, rent examples and story excerpts in sync', () => {
  const full = readFileSync('dist/llms-full.txt', 'utf8');
  const amount = value => Number(value.slice(1));
  assert.equal(amount(facts.nycIncreasedRent) - amount(facts.nycOriginalRent), amount(facts.nycMonthlyDifference));
  for (const prefix of ['', 'es/']) {
    const read = slug => createDocument(readFileSync('dist/' + prefix + slug + '.html', 'utf8'));
    const home = read('index');
    const article = read('how-it-works');
    const stories = read('stories');
    const topics = [...article.querySelectorAll('section.guide-topic')];
    assert.equal(topics.length, 6);
    const links = [...home.querySelectorAll('.topic-grid a')];
    assert.equal(links.length, topics.length);
    for (const [i, topic] of topics.entries()) {
      const label = topic.querySelector('.section-label').textContent;
      assert.equal(links[i].getAttribute('href'), 'how-it-works.html#' + topic.id);
      assert.equal(links[i].querySelector('.recourse-label').textContent, label);
      assert.equal(links[i].querySelector('h3').textContent, topic.querySelector('h2').textContent);
      assert.equal(article.querySelector(`.topic-index a[href="#${topic.id}"]`).textContent, label);
    }
    assert.equal(article.querySelectorAll('.move-story > li').length, 6);
    const steps = article.querySelectorAll('.playbook-steps > li');
    assert.equal(steps.length, 4);
    for (const example of [article.querySelector('.rate-postcard'), steps[2]]) {
      assert.deepEqual(example.textContent.match(/\$\d+/g),
        [facts.nycOriginalRent, facts.nycIncreasedRent, facts.nycMonthlyDifference]);
    }
    assert.equal(steps[2].querySelector('a').getAttribute('href'),
      article.querySelector('.rate-postcard + figcaption a').getAttribute('href'));
    const listing = article.querySelector('.price-check');
    for (const price of listing.textContent.match(/\$\d+/g)) {
      assert(stories.querySelector('#story-003 .story-file-body').textContent.includes(price));
    }
    for (const link of article.querySelectorAll('[data-reader-account] a')) {
      const story = stories.querySelector(link.getAttribute('href').split('.html')[1]);
      assert(story.classList.contains('story-file'));
      assert(!full.includes(story.querySelector('.story-file-byline').textContent.split(' ')[0]));
    }
    assert.equal(article.querySelector('.moving-costs output').getAttribute('for'), 'move-cost move-savings');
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
