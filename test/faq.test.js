import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { createWindow } from '@mixmark-io/domino';
import citations from '../src/data/citations.json' with { type: 'json' };
import facts from '../src/data/facts.json' with { type: 'json' };

const read = file => readFileSync('dist/' + file, 'utf8');

test('insurance operating margin and annual plan price agree with the reported amounts', () => {
  const dollars = amount => Number(amount.replace(/[$,]/g, ''));
  const revenue = dollars(facts.insurancePremiumsMillions);
  const expenses = dollars(facts.insuranceExpensesMillions);
  const income = dollars(facts.insuranceNetMillions);
  assert.equal(Math.round((revenue - expenses) * 10), income * 10);
  assert.equal(Math.round(100 * income / revenue), Number(facts.insuranceMargin));
  assert.equal(Math.round(100 * expenses / revenue), Number(facts.insuranceExpenseShare));
  assert.equal(dollars(facts.insuranceMonthly) * 12, dollars(facts.insuranceAnnual));
});

for (const es of [false, true]) {
  const lang = es ? 'es' : 'en';
  const html = read(es ? 'es/index.html' : 'index.html');

  test(lang + ' FAQ topics, answers and messages work as static HTML', () => {
    const doc = createWindow(html).document;
    const links = [...doc.querySelectorAll('.faq-topics a')];
    const sections = [...doc.querySelectorAll('.faq-topic')];
    assert.deepEqual(links.map(a => a.getAttribute('href')), sections.map(s => '#' + s.id));
    assert.equal(doc.querySelectorAll('#faq [hidden], #faq button').length, 0);
    for (const [index, section] of sections.entries()) {
      assert.equal(links[index].textContent.trim(), section.querySelector('h3').textContent);
      assert(section.querySelector('.faq-note p').textContent.trim());
      assert(section.querySelector('.faq-item[open] .faq-a'));
      for (const item of section.querySelectorAll('.faq-item')) {
        assert(item.id && item.matches('details') && item.querySelector('summary.faq-q'));
      }
    }
    const hrefs = id => Array.from(doc.querySelectorAll(id + ' .faq-a a'), a => a.getAttribute('href'));
    assert(hrefs('#faq-sale-notice').includes(citations.legalAid));
    assert(hrefs('#faq-settlement').includes(citations.nycSettlement));
    assert(hrefs('#faq-amount').includes('#calculator'));
    assert(hrefs('#faq-moving').includes('how-it-works.html#moving-costs'));
  });

  test(lang + ' insurance answers connect plan prices, segment results and claim disputes', () => {
    const doc = createWindow(html).document;
    const guide = createWindow(read(es ? 'es/how-it-works.html' : 'how-it-works.html')).document;
    const insurance = guide.getElementById('insurance');
    const results = insurance.querySelector('.insurance-ledger');
    const rows = Array.from(results.querySelectorAll('li'));
    for (const [share, total] of [
      [facts.insuranceMargin + '¢', facts.insuranceNetMillions],
      [facts.insuranceExpenseShare + '¢', facts.insuranceExpensesMillions],
      ['$1', facts.insurancePremiumsMillions],
    ]) {
      const row = rows.find(item => item.firstElementChild.textContent === share);
      assert(row?.lastElementChild.textContent.startsWith(total + ' '), share + ' → ' + total);
      assert(doc.getElementById('faq-insurance-profit').textContent.includes(total), total);
    }
    assert(doc.querySelector('#faq-insurance-profit a[href="how-it-works.html#insurance"]'));
    assert(doc.querySelector('#faq-insurance a[href="' + citations.insuranceRates + '"]'));
    assert(insurance.querySelector('a[href="index.html#faq-denied"]'));
    assert(doc.querySelector('#faq-denied a[href="' + citations.insuranceComplaint + '"]'));
    for (const key of ['reinsurance2025', 'earningsQ22026', 'protectionPlan', 'jones', 'milwaukeeClaim']) {
      assert(insurance.querySelector('a[href="' + citations[key] + '"]'), key);
    }
  });

  test(lang + ' auction guidance connects renters to the listing, bidder rules and state examples', () => {
    const doc = createWindow(html).document;
    const links = selector => Array.from(doc.querySelectorAll(selector + ' a'), a => a.getAttribute('href'));
    assert(links('#hidden .auction').includes('#faq-bid'));
    assert(links('#auction-help').includes('#faq-bid'));
    assert.deepEqual(links('#faq-bid'), ['#faq-sale-notice', citations.auctionProcess, '#faq-listing', citations.auctionProceeds]);
    assert(links('#faq-listing').includes(citations.storageTreasures));
    assert(links('#faq-listing').includes(citations.auctionSearch));
    assert.deepEqual(links('#faq-bid-refused'), [citations.auctionFacilities, citations.auctionSupport, citations.auctionBuyers]);
    assert(links('#faq-timing').includes('sources.html#auctions'));
    const sources = createWindow(read(es ? 'es/sources.html' : 'sources.html')).document;
    const records = Array.from(sources.querySelectorAll('#auctions li a'), a => a.getAttribute('href'));
    for (const key of ['auctionProcess', 'auctionProceeds', 'auctionPartner', 'auctionSearch',
      'auctionBuyers', 'auctionFacilities', 'nyStorageLien', 'txStorageLien']) {
      assert(records.includes(citations[key]), key);
    }
  });

  test(lang + ' FAQ follows links, supports keyboard navigation and copies only the message', async () => {
    const window = createWindow(html, 'https://localhost/#faq-insurance');
    const { document } = window;
    const get = selector => document.querySelector(selector);
    window.spanish = es;
    window.history.replaceState = (_, __, hash) => { window.location.hash = hash; };
    let copied, selected;
    window.navigator.clipboard = { writeText: async text => { copied = text; } };
    window.getSelection = () => ({ selectAllChildren: node => { selected = node; } });
    runInNewContext(read('faq.js'), window);

    function check(id) {
      const tab = get('.faq-topics [aria-selected="true"]');
      const panels = [...document.querySelectorAll('[role="tabpanel"]:not([hidden])')];
      assert.deepEqual(panels.map(panel => panel.id), [id]);
      assert.equal(panels[0].getAttribute('aria-labelledby'), tab.id);
      assert.equal(tab.getAttribute('aria-controls'), id);
      assert.equal(tab.tabIndex, 0);
      assert(!get('.faq-topics [aria-selected="false"]:not([tabindex="-1"])'));
    }
    check('faq-renting');
    for (const [key, id] of [['ArrowRight', 'faq-rates'], ['End', 'faq-renting'], ['ArrowLeft', 'faq-claims']]) {
      const event = document.createEvent('Event');
      event.initEvent('keydown', true, true);
      event.key = key;
      get('.faq-topics [aria-selected="true"]').dispatchEvent(event);
      check(id);
      assert.equal(get('.lang-switch').hash, '#' + id);
    }
    get('.faq-topics a[href="#faq-auctions"]').click();
    check('faq-auctions');
    get('#faq-timing summary').click();
    assert.equal(window.location.hash, '#faq-timing');
    assert.equal(get('.lang-switch').hash, '#faq-timing');

    const note = get('#faq-auctions .faq-note');
    const copy = note.querySelector('button');
    const status = note.querySelector('[role="status"]');
    copy.click();
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(copied, note.querySelector('p').textContent);
    assert.equal(status.textContent, es ? 'Copiado.' : 'Copied.');
    window.navigator.clipboard.writeText = async () => { throw Error('Clipboard unavailable'); };
    copy.click();
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(selected, note.querySelector('p'));
    assert.match(status.textContent, es ? /seleccionado/ : /selected/);
  });
}
