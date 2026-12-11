/* Laser Cats: light/dark theme switch. Imported from scripts/scripts.js. */
const KEY = 'laser-cats-theme';

function preferred() {
  const saved = localStorage.getItem(KEY);
  if (saved) return saved;
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

function apply(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const btn = document.querySelector('.theme-toggle');
  if (btn) {
    btn.textContent = theme === 'dark' ? 'Lights On' : 'Lights Out';
    btn.setAttribute('aria-label', 'Toggle light/dark mode');
    btn.setAttribute('aria-pressed', theme === 'light');
  }
}

// apply immediately to avoid a flash of the wrong theme
apply(preferred());

function addToggle() {
  const tools = document.querySelector('header .nav-tools');
  if (!tools) return false;
  if (tools.querySelector('.theme-toggle')) return true;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'theme-toggle';
  btn.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    localStorage.setItem(KEY, next);
    apply(next);
  });
  tools.append(btn);
  apply(preferred());
  return true;
}

if (!addToggle()) {
  const obs = new MutationObserver(() => { if (addToggle()) obs.disconnect(); });
  obs.observe(document.documentElement, { childList: true, subtree: true });
}
