import facts from '../src/data/facts.json' with { type: 'json' };
import citations from '../src/data/citations.json' with { type: 'json' };

export function escapeHtml(text) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

export function formatDate(iso, lang, style = 'long') {
  const date = new Date(iso);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== iso) {
    throw new Error(`Invalid ISO date: ${iso}`);
  }
  if (style === 'abbr') {
    const month = date.toLocaleDateString(lang === 'es' ? 'es-ES' : 'en-GB', {
      timeZone: 'UTC', month: 'short',
    });
    return month + (lang === 'es' ? '. de ' : '. ') + date.getUTCFullYear();
  }
  if (!['long', 'short', 'month'].includes(style)) throw new Error(`Unknown date format: ${style}`);
  return date.toLocaleDateString(lang === 'es' ? 'es-ES' : 'en-US', {
    timeZone: 'UTC', year: 'numeric', month: style === 'short' ? 'short' : 'long',
    day: style === 'month' ? undefined : 'numeric',
  });
}

// Template variables contain trusted markup. Data references are escaped for
// HTML by default. Metadata and Markdown use plain text and encode on output.
export function interpolate(source, { lang, file, vars = {}, plain = false }) {
  return source.replace(/\{\{([^{}]+)\}\}/g, (token, key) => {
    if (Object.hasOwn(vars, key)) return vars[key];
    const [, kind, name, style] = /^(fact|cite|date)\.(\w+)(?:\.(\w+))?$/.exec(key) ?? [];
    const data = kind === 'cite' ? citations : facts;
    let value = Object.hasOwn(data, name) ? data[name] : undefined;
    if (kind === 'cite' && typeof value === 'object') value = value?.[lang];
    if (typeof value !== 'string' || !value || (style && kind !== 'date')) {
      throw new Error(`${file}: unknown or empty value ${token}`);
    }
    if (kind === 'date') value = formatDate(value, lang, style);
    if (kind === 'cite' && new URL(value).protocol !== 'https:') {
      throw new Error(`${file}: expected HTTPS for ${token}`);
    }
    return plain ? value : escapeHtml(value);
  });
}
