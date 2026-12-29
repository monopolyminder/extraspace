import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { createWindow } from '@mixmark-io/domino';
import citations from '../src/data/citations.json' with { type: 'json' };
import facts from '../src/data/facts.json' with { type: 'json' };

const read = file => readFileSync('dist/' + file, 'utf8');
const hrefs = (root, selector) => Array.from(root.querySelectorAll(selector), a => a.getAttribute('href'));

test('both source directories expose the same records, topic links and example without JavaScript', () => {
  const english = createWindow(read('sources.html')).document;
  for (const prefix of ['', 'es/']) {
    const doc = createWindow(read(prefix + 'sources.html')).document;
    const groups = [...doc.querySelectorAll('.source-list section')];
    assert(groups.length);
    assert.deepEqual(hrefs(doc, '.source-topics a'), groups.map(group => '#' + group.id));
    for (const group of groups) {
      const links = hrefs(group, 'li a');
      assert(links.length);
      assert.deepEqual(links, hrefs(english.getElementById(group.id), 'li a'));
      assert(links.every(url => url.startsWith('https://')));
    }
    const links = hrefs(doc, '.source-list a');
    assert.equal(new Set(links).size, links.length);
    const guide = createWindow(read(prefix + 'how-it-works.html')).document;
    for (const url of hrefs(guide, 'main a[href^="https://"]')) {
      assert(links.includes(url.split('#')[0]), 'Missing guide source: ' + url);
    }
    assert(doc.querySelector('.source-search[hidden]'));
    assert(!doc.querySelector('.source-list [hidden]'));
    const excerpt = doc.querySelector('.source-excerpt');
    assert.equal(excerpt.getAttribute('href'), citations.nycComplaint + '#page=17');
    assert.deepEqual(excerpt.textContent.match(/\$\d+/g), [facts.nycOriginalRent, facts.nycIncreasedRent]);
    assert(doc.querySelector('#corrections a[href="mailto:editor@extraspacescam.com"]'));
    assert(doc.querySelector('#license a[rel~="license"]'));
  }
});

for (const es of [false, true]) {
  test((es ? 'Spanish' : 'English') + ' source search filters records and topics and clears an empty result', () => {
    const window = createWindow(read(es ? 'es/sources.html' : 'sources.html'), 'https://localhost/');
    const { document } = window;
    const get = selector => document.querySelector(selector);
    const input = get('.source-search input');
    const status = get('.source-search [role="status"]');
    const results = () => hrefs(document, '.source-list li:not([hidden]) a');
    const all = results();
    get('#sources').getBoundingClientRect = () => ({ top: 0 });
    runInNewContext(read('sources.js'), window);
    function search(text) {
      input.value = text;
      const event = document.createEvent('Event');
      event.initEvent('input', true, true);
      input.dispatchEvent(event);
    }
    assert(!get('.source-search').hidden);
    search(es ? '  arbitraje   CALIFORNIA ' : '  arbitration   CALIFORNIA ');
    assert.deepEqual(results(), [citations.ionescu]);
    assert.equal(status.textContent, es ? '1 fuente' : '1 source');
    assert.deepEqual(hrefs(document, '.source-topics a:not([hidden])'), ['#cases']);
    search(es ? 'administracion' : 'who runs');
    assert.deepEqual(results(), hrefs(document, '#management li a'));
    search('zzzzzz');
    assert.deepEqual(results(), []);
    assert(!get('.source-list section:not([hidden])'));
    assert.equal(status.textContent, es ? 'Sin resultados' : 'No matches');
    get('.source-search button').click();
    assert.equal(input.value, '');
    assert.deepEqual(results(), all);
    assert(!get('.source-topics [hidden], .source-list [hidden]'));
  });
}
