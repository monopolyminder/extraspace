import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { createWindow } from '@mixmark-io/domino';
import offices from '../src/data/complaints.json' with { type: 'json' };
import { formatDate } from '../build/content.js';
import { editions } from '../build/pages.js';

const read = file => readFileSync('dist/' + file, 'utf8');
const states = 'AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split(' ');

test('the offline directory covers every state and D.C. in both editions', () => {
  assert.deepEqual(offices.map(o => o.code).sort(), states.toSorted());
  for (const { page, lang, file } of editions) {
    const { document } = createWindow(read(file));
    const guide = document.querySelector('#filing');
    const home = page.slug === 'index';
    assert.equal(Boolean(guide), home);
    assert.equal(document.querySelectorAll('script[src="/complaints.js"][defer]').length, home ? 1 : 0);
    if (!home) continue;
    assert(guide.querySelector('#filing-search[hidden]'));
    assert(guide.querySelector('#draft-tool[hidden]'));
    assert(!guide.querySelector('[name], form[action], [type=file]'));
    assert.equal(guide.querySelectorAll('#office-directory .office').length, states.length);
    assert.equal(guide.querySelectorAll('#filing-search input[type=checkbox]').length, 8);
    assert.equal(document.querySelectorAll('.follow-up input[type=checkbox]').length, 4);
    for (const office of offices) {
      const row = guide.querySelector('[data-code="' + office.code + '"]');
      const es = lang === 'es';
      assert.equal(row.querySelector('h4').textContent, (es && office.nameEs || office.name) + ' (' + office.code + ')');
      assert.equal(row.querySelector('strong').textContent, office.agency);
      assert.equal(row.querySelector('p').textContent, office[lang]);
      assert(office[lang].trim());
      const links = Array.from(row.querySelectorAll('a'), a => a.getAttribute('href'));
      assert.equal(links[0], es && office.urlEs || office.url);
      assert.match(links[0], /^https:\/\/[^/]+\//);
      assert.match(links[1], /^tel:\+1[2-9]\d{9}$/);
      if (office.formEs) assert(links.includes(office.formEs));
      assert.equal(row.querySelector('time').textContent, formatDate(office.checked, lang, 'short'));
    }
  }
  assert(!read('llms-full.txt').includes('Create my draft'));
});

// Run the actual built scripts against the generated HTML. Supply only browser
// APIs that Domino lacks. No navigator.clipboard or network access is required.
function loadGuide(es) {
  const window = createWindow(read(es ? 'es/index.html' : 'index.html'), 'https://localhost/');
  const { document } = window;
  const get = selector => document.querySelector(selector);
  Object.assign(window, {
    innerHeight: 900, scrollY: 0,
    matchMedia: () => ({ addEventListener() {} }),
    ResizeObserver: class { observe() {} },
  });
  window.navigator.languages = ['en'];
  for (const node of document.querySelectorAll('section, body')) {
    node.getBoundingClientRect = () => ({ top: 0, bottom: 0 });
  }
  for (const node of document.querySelectorAll('html, [data-code], [data-statement], [data-for]')) {
    node.dataset = {};
    for (const attr of node.attributes) {
      if (attr.name.startsWith('data-')) node.dataset[attr.name.slice(5)] = attr.value;
    }
  }
  for (const node of document.querySelectorAll('#calculator, .totals')) {
    const query = node.querySelectorAll.bind(node);
    Object.defineProperty(node, 'querySelectorAll', { value: selector => Array.from(query(selector)) });
  }
  for (const node of document.querySelectorAll('input, textarea, select')) {
    node.setCustomValidity = message => { node.validationMessage = message; };
    node.reportValidity = () => !node.validationMessage;
  }
  for (const node of document.querySelectorAll('#filing-match, #auction-help, #draft-review')) {
    node.scrollIntoView = () => {};
  }
  get('#filing-match').replaceChildren = function (child) {
    this.textContent = '';
    this.appendChild(child);
  };
  runInNewContext(read('script.js'), window);
  runInNewContext(read('complaints.js'), window);
  function fire(selector, type) {
    const event = document.createEvent('Event');
    event.initEvent(type, true, true);
    get(selector).dispatchEvent(event);
  }
  function fill(selector, value) {
    get(selector).value = value;
    fire(selector, 'input');
  }
  function choose(code) {
    fill('#facility-state', code);
    fire('#filing-search', 'submit');
  }
  function check(issue, checked = true) {
    const selector = '#filing-search [value="' + issue + '"]';
    get(selector).checked = checked;
    fire(selector, 'change');
  }
  return { window, get, fire, fill, choose, check };
}

for (const es of [false, true]) {
  const lang = es ? 'es' : 'en';
  test(lang + ' guide matches names and codes and tailors evidence and urgent help', () => {
    const { get, choose, check } = loadGuide(es);
    assert(get('#filing-result').hidden);
    for (const office of offices) {
      for (const name of new Set([office.code.toLowerCase(), office.name, office.nameEs || office.name])) {
        choose(name);
        assert.equal(get('#filing-match .office').getAttribute('data-code'), office.code);
        assert.equal(get('#nyc-option').hidden, office.code !== 'NY');
      }
    }
    choose('Washington, D.C.');
    assert.equal(get('#filing-match .office').getAttribute('data-code'), 'DC');
    choose('Atlantis');
    assert(get('#filing-result').hidden);
    assert(get('#facility-state').validationMessage);
    choose('NY');
    assert(!get('#facility-state').validationMessage);
    check('auction');
    assert(!get('#auction-help').hidden);
    assert(get('[data-for="damage"]').hidden);
    check('damage');
    assert(!get('[data-for="damage"]').hidden);
    check('auction', false);
    check('sold');
    assert(get('#auction-help').hidden);
    assert(!get('[data-for="auction sold"]').hidden);
  });

  test(lang + ' drafts copy edited text, preserve dates and ignore unselected rates', async () => {
    const { window, get, fire, fill, choose, check } = loadGuide(es);
    check('rent');
    choose('NY');
    assert(get('.use-rates').hidden);
    fill('#original', '89,00');
    assert(get('.use-rates').hidden);
    fill('#current', '167');
    assert(!get('.use-rates').hidden);
    assert.equal(get('#old-rent').value, '');
    fire('.use-rates', 'click');
    fill('#rental-date', '2026-03-01');
    fill('#notice-days', '0');
    fill('#account', '<b>test</b>');
    fill('#remedy', 'Refund');
    fire('#draft-form', 'submit');
    const draft = get('#draft-text').value;
    assert.match(draft, /87\.6%/);
    assert.match(draft, es ? /1 de marzo/ : /March 1/);
    assert.match(draft, es ? /No recibí aviso previo/ : /no advance notice/);
    assert(draft.includes('<b>test</b>'));
    assert(!get('#draft-review b'));
    assert(!get('#draft-review').hidden);
    fill('#draft-text', 'edited');
    let copied;
    window.navigator.clipboard = { async writeText(value) { copied = value; } };
    fire('#copy-account', 'click');
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(copied, 'edited');
    assert(get('#copy-status').textContent);
    assert.match(get('#account-count').textContent, /^6 /);
    assert.equal(get('#draft-resolution').value, 'Refund');
    fill('#draft-resolution', 'partial refund');
    fire('#copy-resolution', 'click');
    assert.equal(copied, 'partial refund');
    assert.match(get('#resolution-count').textContent, /^14 /);
    fire('#copy-draft', 'click');
    assert.equal(copied, 'edited\n\n' + (es ? 'Solución que solicito' : 'Requested resolution') + '\npartial refund');
    fill('#new-rent', '12.345');
    fire('#draft-form', 'submit');
    assert(get('#new-rent').validationMessage);
    check('rent', false);
    assert(get('#notice-field').hidden);
    check('notice');
    assert(!get('#notice-field').hidden);
    fill('#notice-days', '1');
    assert(!get('#draft-changed').hidden);
    window.confirm = () => false;
    fire('#draft-form', 'submit');
    assert.equal(get('#draft-text').value, 'edited');
    window.confirm = () => true;
    fire('#draft-form', 'submit');
    assert(!get('#draft-text').value.includes('87.6%'));
    assert.match(get('#draft-text').value, es ? /1 día de anticipación/ : /1 day of advance notice/);
  });

  test(lang + ' guide builds a rate dispute from amounts and selections without a written narrative', () => {
    const { get, fire, fill, choose, check } = loadGuide(es);
    choose('TX');
    check('rent');
    fill('#ad-rent', '75');
    fill('#old-rent', '89,50');
    fill('#new-rent', '167.25');
    fill('#paid-months', '3');
    fill('#contact-method', es ? 'por teléfono' : 'by phone');
    fill('#contact-date', '2026-04-15');
    const reply = es ? 'No he recibido respuesta.' : 'I haven’t received a reply.';
    fill('#contact-result', reply);
    fire('#draft-form', 'submit');
    assert(get('#remedy').validationMessage);
    const request = '#requests [data-for="rent"] input';
    get(request).checked = true;
    fire(request, 'input');
    assert(!get('#remedy').validationMessage);
    fire('#draft-form', 'submit');
    const story = get('#draft-text').value;
    for (const part of ['$75', '$89.50', '$167.25', '$77.75', '$233.25', reply]) assert(story.includes(part), part);
    assert(story.includes(es ? 'por teléfono el 15 de abril' : 'by phone on April 15'));
    assert(!story.includes('undefined'));
    assert(get('#draft-resolution').value.includes(get(request).parentNode.textContent.trim()));
    fill('#contact-method', '');
    fill('#paid-months', '');
    fire('#draft-form', 'submit');
    assert(!get('#draft-text').value.includes('$233.25'));
    assert(!get('#draft-text').value.includes(reply));
  });

  test(lang + ' generator omits hidden details and requests when issues change', () => {
    const { get, fire, fill, choose, check } = loadGuide(es);
    choose('CA');
    check('other');
    fill('#remedy', 'My request');
    fire('#draft-form', 'submit');
    assert(get('#account').validationMessage);
    check('other', false);
    for (const issue of ['damage', 'fees', 'lockout', 'auction']) check(issue);
    fill('#fee-name', 'Admin');
    fill('#fee-amount', '22.80');
    fill('#loss-amount', '345.99');
    fill('#damage-details', 'Books');
    fill('#lockout-reason', 'Balance');
    fill('#auction-date', '2026-07-07');
    fill('#auction-items', 'Papers');
    get('#requests [data-for="auction"] input').checked = true;
    fire('#draft-form', 'submit');
    const story = get('#draft-text').value;
    for (const part of ['Admin', '$22.80', 'Books', '$345.99', 'Balance', 'Papers', '2026']) assert(story.includes(part), part);
    assert.match(get('#draft-resolution').value, es ? /Suspender/ : /Pause/);
    check('sold');
    fill('#sold-date', '2026-07-12');
    fire('#draft-form', 'submit');
    assert.match(get('#draft-text').value, es
      ? /programó la subasta.*7 de julio.*Subastaron.*12 de julio/s
      : /scheduled for July 7.*auctioned on July 12/s);
    fill('#fee-amount', 'bad');
    fire('#draft-form', 'submit');
    assert(get('#fee-amount').validationMessage);
    for (const issue of ['damage', 'fees', 'lockout', 'auction']) check(issue, false);
    fill('#sold-date', '2025-11-30');
    fire('#draft-form', 'submit');
    assert.match(get('#draft-text').value, /2025/);
    assert.doesNotMatch(get('#draft-text').value, /Admin|Books|345|Balance|2026/);
    assert.equal(get('#draft-resolution').value, 'My request');
  });
}
