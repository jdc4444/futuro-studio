const scheme = window.matchMedia('(prefers-color-scheme: light)');
function syncScheme() {
  document.documentElement.classList.toggle('light', scheme.matches);
  window.dispatchEvent(new Event('themechange'));
}
syncScheme();
scheme.addEventListener('change', syncScheme);
