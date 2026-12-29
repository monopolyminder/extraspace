const spanish = document.documentElement.lang === 'es';

function initNavigation() {
  const menu = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.top-nav');
  const setOpen = open => {
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('expanded', open);
  };

  menu.addEventListener('click', () => {
    const open = !nav.classList.contains('expanded');
    setOpen(open);
    if (open) nav.querySelector('.nav-links a').focus();
  });
  document.addEventListener('click', event => {
    if (!nav.contains(event.target) || event.target.closest('a')) setOpen(false);
  });
  document.addEventListener('focusin', event => {
    if (!nav.contains(event.target)) setOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('expanded')) {
      setOpen(false);
      menu.focus();
    }
  });

  // Preserve the reader's place when changing languages, including story links.
  const language = document.querySelector('.lang-switch');
  const translate = () => {
    const target = document.getElementById(location.hash.slice(1));
    language.hash = target ? location.hash : '';
    if (target?.matches('details')) target.open = true;
  };
  window.addEventListener('hashchange', translate);
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    const target = document.getElementById(link.hash.slice(1));
    if (target?.matches('details')) link.addEventListener('click', () => { target.open = true; });
  });
  translate();
  suggestTranslation(language);

  const progress = document.querySelector('.progress');
  const back = document.getElementById('backToTop');
  const links = [...nav.querySelectorAll('a[href^="#"]:not(.nav-logo)')];
  const sections = links.map(link => document.getElementById(link.hash.slice(1)));
  function update() {
    const height = document.documentElement.scrollHeight - innerHeight;
    const fraction = height > 0 ? Math.max(0, Math.min(1, scrollY / height)) : 0;
    progress.style.transform = 'scaleX(' + fraction + ')';
    back.classList.toggle('visible', scrollY > innerHeight);
    sections.forEach((section, index) => {
      const rect = section.getBoundingClientRect();
      links[index].classList.toggle('active', rect.top <= innerHeight / 3 && rect.bottom > innerHeight / 3);
    });
  }
  window.addEventListener('scroll', update, { passive: true });
  new ResizeObserver(update).observe(document.body);
  update();
}

function suggestTranslation(language) {
  const remember = lang => {
    try { localStorage.setItem('lang', lang); } catch {}
  };
  language.addEventListener('click', () => remember(language.dataset.lang));
  if (spanish || !navigator.languages.some(code => /^es(-|$)/i.test(code))) return;
  try { if (localStorage.getItem('lang')) return; } catch {}
  const notice = document.createElement('aside');
  notice.lang = 'es';
  notice.className = 'language-notice';
  const link = document.createElement('a');
  link.textContent = 'Ver esta página en español';
  link.href = language.href;
  link.addEventListener('click', () => remember('es'));
  const dismiss = document.createElement('button');
  dismiss.textContent = '×';
  dismiss.setAttribute('aria-label', 'Cerrar');
  dismiss.addEventListener('click', () => {
    remember('en');
    notice.remove();
  });
  notice.append(link, dismiss);
  document.body.appendChild(notice);
}

function initTheme() {
  const toggle = document.getElementById('themeToggle');
  const media = matchMedia('(prefers-color-scheme: dark)');
  const apply = theme => {
    document.documentElement.dataset.theme = theme;
    const lightLabel = spanish ? 'Usar tema claro' : 'Switch to light theme';
    const darkLabel = spanish ? 'Usar tema oscuro' : 'Switch to dark theme';
    toggle.setAttribute('aria-label', theme === 'dark' ? lightLabel : darkLabel);
  };
  apply(document.documentElement.dataset.theme);
  toggle.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    apply(next);
    try { localStorage.setItem('theme', next); } catch {}
  });
  media.addEventListener('change', () => {
    try { if (localStorage.getItem('theme')) return; } catch {}
    apply(media.matches ? 'dark' : 'light');
  });
}

function initReport() {
  const dialog = document.getElementById('report');
  if (!dialog?.showModal) return;
  const trigger = document.getElementById('heroVideoTrigger');
  const host = document.getElementById('heroVideoHost');
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    dialog.showModal();
    const frame = document.createElement('iframe');
    frame.title = document.getElementById('videoTitle').textContent;
    frame.src = 'https://www.youtube-nocookie.com/embed/' + trigger.dataset.ytId + '?autoplay=1&rel=0';
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    host.replaceChildren(frame);
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => host.replaceChildren());
}

// Both calculators accept a decimal point or comma and do the arithmetic in cents.
function readCents(input, allowZero = false) {
  const value = input.value.trim().replace(/^\$\s*/, '').replace(',', '.');
  const cents = /^\d+(\.\d{0,2})?$/.test(value) ? Math.round(Number(value) * 100) : NaN;
  const valid = Number.isSafeInteger(cents) && (allowZero || cents > 0);
  input.setAttribute('aria-invalid', String(!valid));
  return valid ? cents : NaN;
}

function initMovingCosts() {
  const panel = document.querySelector('.moving-costs');
  if (!panel) return;
  const result = panel.querySelector('output');
  const cost = document.getElementById('move-cost');
  const savings = document.getElementById('move-savings');
  function calculate() {
    const upfront = readCents(cost, true);
    const monthly = readCents(savings);
    const months = Math.ceil(upfront / monthly);
    if (!Number.isFinite(months)) {
      result.textContent = spanish
        ? 'Ingrese un costo de cero o más y un ahorro mensual mayor que cero.'
        : 'Enter a moving cost of zero or more and monthly savings above zero.';
    } else if (months === 0) {
      result.textContent = spanish ? 'Ahorra desde el primer mes.' : 'You start saving in the first month.';
    } else {
      result.textContent = spanish
        ? `Recupera el costo en ${months} ${months === 1 ? 'mes' : 'meses'}.`
        : `You break even in ${months} ${months === 1 ? 'month' : 'months'}.`;
    }
  }
  panel.addEventListener('input', calculate);
  calculate();
  panel.hidden = false;
}

function initCalculator() {
  const calculator = document.getElementById('calculator');
  if (!calculator) return;
  const rates = [...calculator.querySelectorAll('input')];
  const error = calculator.querySelector('.calc-error');
  const totals = calculator.querySelector('.totals');
  const [percent, monthly, annual] = totals.querySelectorAll('b');
  const locale = spanish ? 'es-US' : 'en-US';
  const dollars = new Intl.NumberFormat(locale, {
    style: 'currency', currency: 'USD', signDisplay: 'exceptZero', minimumFractionDigits: 0,
  });
  const change = new Intl.NumberFormat(locale, {
    style: 'percent', signDisplay: 'exceptZero', maximumFractionDigits: 1,
  });

  function calculate() {
    const [original, current] = rates.map(input => readCents(input));
    totals.hidden = !original || !current;
    error.hidden = !totals.hidden;
    if (totals.hidden) return;
    const difference = current - original;
    percent.textContent = change.format(difference / original);
    monthly.textContent = dollars.format(difference / 100);
    annual.textContent = dollars.format(difference * 12 / 100);
  }
  calculator.addEventListener('input', calculate);
  calculate();
}

initNavigation();
initTheme();
initReport();
initCalculator();
initMovingCosts();
