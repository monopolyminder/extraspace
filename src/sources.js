// Filter the same records and topic links that are available without JavaScript.
const search = document.querySelector('.source-search');
const input = search.querySelector('input');
const clear = search.querySelector('button');
const feedback = search.querySelector('[role="status"]');
const directory = document.getElementById('sources');
const es = document.documentElement.lang === 'es';
const normalize = text => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');

const topics = Array.from(directory.querySelectorAll('.source-topics a'), link => {
  const section = document.getElementById(link.hash.slice(1));
  const heading = link.textContent + ' ' + section.querySelector('h3').textContent;
  const items = Array.from(section.querySelectorAll('li'), row => ({
    row, text: normalize(heading + ' ' + row.textContent),
  }));
  return { link, section, items };
});

function filterSources() {
  const terms = normalize(input.value).trim().split(/\s+/).filter(Boolean);
  let matches = 0;
  for (const { link, section, items } of topics) {
    let count = 0;
    for (const { row, text } of items) {
      row.hidden = !terms.every(term => text.includes(term));
      if (!row.hidden) count++;
    }
    link.hidden = section.hidden = !count;
    matches += count;
  }
  clear.hidden = !terms.length;
  const unit = es ? 'fuente' : 'source';
  const empty = es ? 'Sin resultados' : 'No matches';
  feedback.textContent = matches ? matches + ' ' + unit + (matches === 1 ? '' : 's') : empty;
}

function updateResults() {
  // The search field can be sticky far down the directory.
  if (directory.getBoundingClientRect().top < 0) directory.scrollIntoView({ behavior: 'instant' });
  filterSources();
}

input.addEventListener('input', updateResults);
clear.addEventListener('click', () => {
  input.value = '';
  input.focus();
  updateResults();
});
filterSources();
search.hidden = false;
