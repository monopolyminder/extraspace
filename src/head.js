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

// Choose the sequence before paint. Use fresh counters for the redesigned site.
if (matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  try {
    const home = /^\/(?:es\/)?(?:index\.html)?$/.test(location.pathname);
    const intros = Number(localStorage.getItem('guide-intros'));
    const plays = Number(sessionStorage.getItem('guide-wordmarks'));
    if (home && intros < 2) {
      localStorage.setItem('guide-intros', String(intros + 1));
      root.classList.add('intro');
    } else if (plays < 3) {
      sessionStorage.setItem('guide-wordmarks', String(plays + 1));
      root.classList.add('wordmark-animate');
    }
  } catch {
    // With browser storage blocked, keep the complete static wordmark.
  }
}
