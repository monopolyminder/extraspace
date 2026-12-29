// Run before first paint so returning readers see their chosen theme immediately.
const root = document.documentElement;
root.classList.replace('no-js', 'js');
let storedTheme;
try {
  storedTheme = localStorage.getItem('theme');
} catch {}
root.dataset.theme = ['light', 'dark'].includes(storedTheme)
  ? storedTheme
  : (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
