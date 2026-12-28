import offices from '../src/data/complaints.json' with { type: 'json' };
import { escapeHtml, formatDate } from './content.js';

function external(url, label) {
  if (new URL(url).protocol !== 'https:') throw new Error(`Invalid complaint URL: ${url}`);
  return `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`;
}

// The searchable guide uses the same records as the plain HTML directory.
export function officeDirectory(lang) {
  const es = lang === 'es';
  const name = office => es && office.nameEs ? office.nameEs : office.name;
  return offices.toSorted((a, b) => name(a).localeCompare(name(b), lang)).map(office => {
    const phone = es && office.phoneEs ? office.phoneEs : office.phone;
    const url = es && office.urlEs ? office.urlEs : office.url;
    if (!/^[A-Z]{2}$/.test(office.code) || !/^\d{3}-\d{3}-\d{4}$/.test(phone)) {
      throw new Error(`Invalid office code or phone for ${office.name}`);
    }
    const label = url.endsWith('.pdf')
      ? (es ? 'Descargar formulario (PDF)' : 'Download complaint form (PDF)')
      : (es ? 'Abrir página de quejas' : 'Open complaint page');
    const spanishForm = office.formEs
      ? external(office.formEs, 'Formulario en español (PDF)')
      : !es && office.urlEs ? external(office.urlEs, 'En español') : '';
    return `<div class="office" data-code="${office.code}" data-name="${escapeHtml(office.name)}">
      <h4>${escapeHtml(name(office))} (${office.code})</h4>
      <strong lang="en">${escapeHtml(office.agency)}</strong>
      <p>${escapeHtml(office[lang])}</p>
      <div class="office-links">
        ${external(url, label)}
        <a href="tel:+1${phone.replaceAll('-', '')}">${phone}</a>
        ${spanishForm}
      </div>
      <small>${es ? 'Revisado el' : 'Reviewed'} <time datetime="${office.checked}">${formatDate(office.checked, lang, 'short')}</time></small>
    </div>`;
  }).join('\n');
}
