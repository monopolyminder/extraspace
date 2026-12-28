// Homepages load this after script.js, which provides spanish and readCents.
function initComplaintGuide() {
  const byId = id => document.getElementById(id);
  const search = byId('filing-search');
  const state = byId('facility-state');
  const result = byId('filing-result');
  const match = byId('filing-match');
  const urgent = byId('auction-help');
  const issues = [...search.querySelectorAll('input[type=checkbox]')];
  const rent = issues.find(item => item.value === 'rent');
  const noticeDays = byId('notice-days');
  const draft = byId('draft-form');
  const account = byId('account');
  const remedy = byId('remedy');
  const contact = byId('contact-method');
  const review = byId('draft-review');
  const text = byId('draft-text');
  const resolution = byId('draft-resolution');
  const status = byId('copy-status');
  const manual = byId('manual-copy');
  const locale = spanish ? 'es-US' : 'en-US';
  const dollars = new Intl.NumberFormat(locale, {
    style: 'currency', currency: 'USD', minimumFractionDigits: 0,
  });
  const withCents = new Intl.NumberFormat(locale, { style: 'currency', currency: 'USD' });
  const money = cents => (cents % 100 ? withCents : dollars).format(cents / 100);
  const percent = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1 });
  const date = new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' });

  // Match exact names in either language, postal codes and datalist selections.
  const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f.]/g, '')
    .trim().toLowerCase().replace(/\s+/g, ' ');
  const offices = new Map();
  for (const office of document.querySelectorAll('#office-directory .office')) {
    const { code, name } = office.dataset;
    const label = office.querySelector('h4').textContent;
    const option = document.createElement('option');
    option.value = label;
    if (!label.startsWith(name)) option.label = name;
    byId('state-list').appendChild(option);
    for (const key of [code, name, label, label.split(' (')[0]]) offices.set(normalize(key), office);
  }
  offices.set('washington dc', offices.get('dc'));
  offices.set('washington, dc', offices.get('dc'));

  function clearCopy() {
    status.textContent = '';
    manual.hidden = true;
    manual.value = '';
  }

  function answersChanged() {
    byId('draft-changed').hidden = review.hidden;
    clearCopy();
  }

  function updateIssues() {
    const selected = issues.filter(item => item.checked).map(item => item.value);
    urgent.hidden = !selected.includes('auction');
    byId('notice-field').hidden = noticeDays.disabled = !rent.checked && !selected.includes('notice');
    for (const item of result.querySelectorAll('[data-for]')) {
      const relevant = item.dataset.for.split(' ').some(key => selected.includes(key));
      item.hidden = !relevant && (item.tagName !== 'LI' || selected.length > 0);
      if (item.tagName === 'FIELDSET') item.disabled = item.hidden;
      if (item.tagName === 'LABEL') item.querySelector('input').disabled = item.hidden;
    }
    account.required = !selected.some(key => key !== 'other');
    byId('account-label').textContent = account.required
      ? (spanish ? '¿Qué pasó?' : 'What happened?')
      : (spanish ? '¿Quiere agregar algo más?' : 'Anything else you want to add?');
    account.setCustomValidity('');
    remedy.setCustomValidity('');
  }

  function updateContact() {
    for (const input of [byId('contact-date'), byId('contact-result')]) {
      input.parentNode.hidden = input.disabled = !contact.value;
    }
  }

  state.addEventListener('input', () => {
    state.setCustomValidity('');
    result.hidden = true;
    answersChanged();
  });
  search.addEventListener('change', event => {
    if (event.target === state) return;
    updateIssues();
    answersChanged();
  });
  search.addEventListener('submit', event => {
    event.preventDefault();
    const office = offices.get(normalize(state.value));
    if (!office) {
      state.setCustomValidity(spanish
        ? 'Elija un estado de la lista o escriba su abreviatura de dos letras.'
        : 'Choose a state from the list or enter its two-letter abbreviation.');
      state.reportValidity();
      return;
    }
    state.value = office.querySelector('h4').textContent;
    match.replaceChildren(office.cloneNode(true));
    byId('nyc-option').hidden = office.dataset.code !== 'NY';
    byId('office-directory').open = false;
    updateIssues();
    result.hidden = false;
    match.focus();
    (urgent.hidden ? match : urgent).scrollIntoView({ block: 'start' });
  });

  // The calculator initially shows an example. Offer an explicit transfer only
  // after the renter has entered both amounts, including cents.
  const calculator = byId('calculator');
  const entered = new Set();
  const useRates = draft.querySelector('.use-rates');
  const oldRent = byId('old-rent');
  const newRent = byId('new-rent');
  calculator.addEventListener('input', event => {
    entered.add(event.target.id);
    const original = readCents(byId('original'));
    const current = readCents(byId('current'));
    useRates.hidden = !entered.has('original') || !entered.has('current') || !(current > original);
    if (!useRates.hidden) {
      const amounts = money(original) + ' → ' + money(current);
      useRates.textContent = (spanish ? 'Usar mis cifras de la calculadora ' : 'Use my calculator amounts ') + amounts;
    }
  });
  calculator.querySelector('a[href="#filing"]').addEventListener('click', () => {
    if (rent.checked) return;
    rent.checked = true;
    updateIssues();
    answersChanged();
  });
  useRates.addEventListener('click', () => {
    oldRent.value = byId('original').value;
    newRent.value = byId('current').value;
    clearRateErrors();
    answersChanged();
    oldRent.focus();
  });

  function clearRateErrors() {
    for (const input of [oldRent, newRent]) {
      input.setCustomValidity('');
      input.removeAttribute('aria-invalid');
    }
  }
  draft.addEventListener('input', event => {
    event.target.setCustomValidity('');
    event.target.removeAttribute('aria-invalid');
    if (event.target === contact) updateContact();
    if (event.target.type === 'checkbox') remedy.setCustomValidity('');
    if (event.target === oldRent || event.target === newRent) clearRateErrors();
    answersChanged();
  });

  const value = id => byId(id).value.trim();
  const dated = id => value(id) ? date.format(new Date(value(id))) : '';
  const onDate = id => value(id) ? (spanish ? ' el ' : ' on ') + dated(id) : '';
  const sentence = s => /[.!?…]$/.test(s) ? s : s + '.';

  function invalid(input, message) {
    input.setCustomValidity(message);
    input.reportValidity();
  }

  // Empty fields are unknown. Validate only the amounts for selected issues.
  function readAmounts() {
    const amounts = {};
    for (const input of draft.querySelectorAll('input[inputmode=decimal]')) {
      if (input.closest('fieldset').disabled || !input.value.trim()) continue;
      const cents = readCents(input, input.id === 'ad-rent');
      if (!Number.isFinite(cents)) return invalid(input, spanish
        ? 'Ingrese un monto en dólares con un máximo de dos decimales.'
        : 'Enter a dollar amount with up to two decimals.');
      amounts[input.id] = cents;
    }
    const before = amounts['old-rent'];
    const after = amounts['new-rent'];
    if (before && after && after <= before) return invalid(newRent, spanish
      ? 'La nueva renta debe ser mayor que la original para calcular el aumento.'
      : 'For a rent increase, the new rent must be higher than the original rent.');
    return amounts;
  }

  function rentStatement(amounts) {
    const ad = amounts['ad-rent'];
    const before = amounts['old-rent'];
    const after = amounts['new-rent'];
    const months = Number(value('paid-months'));
    const parts = [];
    if (ad !== undefined) parts.push(spanish
      ? `La renta anunciada era de ${money(ad)} al mes.`
      : `The advertised rent was ${money(ad)} per month.`);
    if (value('price-terms')) parts.push(sentence(value('price-terms')));
    if (before && after) {
      const extra = after - before;
      const change = percent.format(extra / before);
      parts.push(spanish
        ? `Mi renta mensual subió de ${money(before)} a ${money(after)}, un aumento de ${money(extra)} al mes (${change}).`
        : `My monthly rent rose from ${money(before)} to ${money(after)}, an increase of ${money(extra)} per month (${change}).`);
    } else {
      parts.push(rent.dataset.statement);
      if (before) parts.push(spanish ? `Mi renta inicial era de ${money(before)} al mes.` : `My original rent was ${money(before)} per month.`);
      if (after) parts.push(spanish ? `La nueva tarifa es de ${money(after)} al mes.` : `The new rate is ${money(after)} per month.`);
    }
    if (value('increase-date')) parts.push(spanish
      ? `La fecha de inicio del aumento es el ${dated('increase-date')}.`
      : `The effective date of the increase is ${dated('increase-date')}.`);
    if (months) {
      parts.push(spanish
        ? `Pagué la nueva tarifa durante ${months} ${months === 1 ? 'mes' : 'meses'}.`
        : `I paid the new rate for ${months} ${months === 1 ? 'month' : 'months'}.`);
      if (before && after) {
        const total = money((after - before) * months);
        parts.push(spanish
          ? `En total, pagué ${total} más de lo que habría pagado con la tarifa original.`
          : `In total, I paid ${total} more than I would have at my original rate.`);
      }
    }
    return parts.join(' ');
  }

  function noticeStatement(days) {
    if (!days) return spanish ? 'No recibí aviso previo.' : 'I received no advance notice.';
    return spanish
      ? `Recibí el aviso con ${days} ${days === 1 ? 'día' : 'días'} de anticipación.`
      : `I received ${days} ${days === 1 ? 'day' : 'days'} of advance notice.`;
  }

  function issueStatement(item, amounts) {
    const base = item.dataset.statement;
    switch (item.value) {
      case 'rent':
        return rentStatement(amounts);
      case 'fees': {
        const name = value('fee-name');
        const fee = amounts['fee-amount'];
        if (!name && !fee && !value('fee-date')) return base;
        const amount = fee ? (spanish ? ' de ' : ' of ') + money(fee) : '';
        const label = name ? (spanish ? ` («${name}»)` : ` (“${name}”)`) : '';
        return spanish
          ? `Me aplicaron un cargo${amount}${label}${onDate('fee-date')}. No vi que se anunciara con anticipación.`
          : `I was charged a fee${amount}${label}${onDate('fee-date')}. I hadn’t seen this fee disclosed in advance.`;
      }
      case 'damage': {
        const parts = [value('damage-date')
          ? (spanish ? 'Descubrí daños en mis pertenencias' : 'I discovered damage to my belongings') + onDate('damage-date') + '.'
          : base];
        if (value('damage-details')) parts.push(sentence(value('damage-details')));
        if (amounts['loss-amount']) parts.push(spanish
          ? `Calculo que perdí ${money(amounts['loss-amount'])}.`
          : `I estimate my loss at ${money(amounts['loss-amount'])}.`);
        return parts.join(' ');
      }
      case 'lockout': {
        const reason = value('lockout-reason');
        let statement = value('lockout-date')
          ? (spanish ? 'Me negaron el acceso a mi bodega por primera vez' : 'I was first denied access to my unit') + onDate('lockout-date') + '.'
          : base;
        if (reason) statement += ' ' + sentence((spanish ? 'El motivo que dio la sucursal fue ' : 'The reason the facility gave was ') + reason);
        return statement;
      }
      case 'auction':
        return value('auction-date')
          ? (spanish ? 'Se programó la subasta para el ' : 'The auction was scheduled for ') + dated('auction-date') + '.'
          : base;
      case 'sold':
        return value('sold-date')
          ? (spanish ? 'Subastaron mis pertenencias' : 'My belongings were auctioned') + onDate('sold-date') + '.'
          : base;
      default:
        return base;
    }
  }

  function description(amounts) {
    const location = [value('facility-city'), state.value.split(' (')[0]].filter(Boolean).join(', ');
    const intro = spanish
      ? `Renté una bodega de Extra Space Storage en ${location}.`
      : `I rented a unit at Extra Space Storage in ${location}.`;
    const moved = value('rental-date') ? (spanish ? ' Empecé a rentarla' : ' I moved in') + onDate('rental-date') + '.' : '';
    const paragraphs = [intro + moved];
    for (const item of issues) {
      if (item.value === 'notice' && !noticeDays.disabled && noticeDays.value) {
        paragraphs.push(noticeStatement(Number(noticeDays.value)));
      } else if (item.checked && item.dataset.statement) {
        paragraphs.push(issueStatement(item, amounts));
      }
    }
    if (!byId('auction-items').closest('fieldset').disabled && value('auction-items')) {
      paragraphs.push(sentence((spanish ? 'En la bodega tenía ' : 'The unit contained ') + value('auction-items')));
    }
    if (contact.value) {
      const contacted = (spanish ? 'Me comuniqué con Extra Space Storage ' : 'I contacted Extra Space Storage ') + contact.value;
      paragraphs.push([contacted + onDate('contact-date') + '.', byId('contact-result').value].filter(Boolean).join(' '));
    }
    if (account.value.trim()) paragraphs.push(account.value.trim());
    return paragraphs.join('\n\n');
  }

  function requestedResolution() {
    const requests = [];
    for (const box of draft.querySelectorAll('#requests input')) {
      if (box.checked && !box.disabled) requests.push(box.parentNode.textContent.trim());
    }
    const suggestions = requests.map(request => '• ' + request).join('\n');
    return [suggestions, remedy.value.trim()].filter(Boolean).join('\n');
  }

  function fullComplaint() {
    const request = spanish ? 'Solución que solicito' : 'Requested resolution';
    return [text.value, resolution.value.trim() ? request + '\n' + resolution.value : ''].filter(Boolean).join('\n\n');
  }

  function updateCounts() {
    for (const [field, id] of [[text, 'account-count'], [resolution, 'resolution-count']]) {
      const n = field.value.length;
      byId(id).textContent = n + (spanish ? (n === 1 ? ' carácter' : ' caracteres') : (n === 1 ? ' character' : ' characters'));
    }
    clearCopy();
  }

  let generated = '';
  draft.addEventListener('submit', event => {
    event.preventDefault();
    const amounts = readAmounts();
    if (!amounts) return;
    if (account.required && !account.value.trim()) return invalid(account, spanish
      ? 'Describa el problema o marque una opción arriba.'
      : 'Describe the issue or select one above.');
    const requested = requestedResolution();
    if (!requested) return invalid(remedy, spanish
      ? 'Elija una opción o escriba la solución que busca.'
      : 'Choose a request above or write your own.');
    if (!review.hidden && fullComplaint() !== generated && !window.confirm(spanish
      ? '¿Reemplazar el texto que editó con el nuevo borrador?'
      : 'Replace your edited text with a new draft?')) return;
    text.value = description(amounts);
    resolution.value = requested;
    generated = fullComplaint();
    review.hidden = false;
    byId('draft-changed').hidden = true;
    updateCounts();
    text.focus();
    review.scrollIntoView({ block: 'start' });
  });

  review.addEventListener('input', updateCounts);
  async function copy(field) {
    clearCopy();
    const content = field ? field.value : fullComplaint();
    if (!content.trim()) {
      (field || text).focus();
      status.textContent = spanish ? 'Escriba el texto que desea copiar.' : 'Enter some text to copy first.';
      return;
    }
    try {
      await navigator.clipboard.writeText(content);
      status.textContent = spanish ? 'Texto copiado.' : 'Copied.';
    } catch {
      if (!field) {
        manual.value = content;
        manual.hidden = false;
      }
      (field || manual).focus();
      (field || manual).select();
      status.textContent = spanish
        ? 'Texto seleccionado. Use la opción Copiar de su dispositivo.'
        : 'Text selected. Use your device’s Copy command.';
    }
  }
  byId('copy-account').addEventListener('click', () => copy(text));
  byId('copy-resolution').addEventListener('click', () => copy(resolution));
  byId('copy-draft').addEventListener('click', () => copy());
  byId('draft-tool').querySelector('.clear-draft').addEventListener('click', () => {
    if (!window.confirm(spanish ? '¿Borrar los datos y el texto de la queja?' : 'Clear your draft and the details you entered here?')) return;
    draft.reset();
    for (const input of draft.querySelectorAll('input, textarea, select')) {
      input.setCustomValidity('');
      input.removeAttribute('aria-invalid');
    }
    updateContact();
    generated = text.value = resolution.value = '';
    clearCopy();
    review.hidden = true;
    byId('facility-city').focus();
  });

  updateIssues();
  updateContact();
  result.hidden = true;
  match.hidden = byId('draft-tool').hidden = search.hidden = false;
}

initComplaintGuide();
