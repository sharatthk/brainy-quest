// Hash router. Handlers may return a cleanup function.
const routes = [];
let cleanup = null;

// menu: a screen that is safe to draw again when progress arrives from another tab or device (never a quiz).
export function route(pattern, handler, { menu = false } = {}) {
  const re = new RegExp(`^${pattern.replace(/:(\w+)/g, '(?<$1>[^/]+)')}$`);
  routes.push({ re, handler, menu });
}

export function go(path) {
  if (location.hash === `#${path}`) render();
  else location.hash = path;
}

export function render() {
  if (typeof cleanup === 'function') cleanup();
  cleanup = null;
  document.querySelectorAll('.modal-back').forEach(m => m.remove()); // a popup never outlives its screen
  const path = location.hash.slice(1) || '/';
  for (const r of routes) {
    const m = path.match(r.re);
    if (m) {
      const params = Object.fromEntries(Object.entries(m.groups || {}).map(([k, v]) => [k, decodeURIComponent(v)]));
      cleanup = r.handler(params);
      return;
    }
  }
  go('/');
}

// Show progress that came from another tab or device, if the player is on a menu and not busy with a popup or typing.
export function refreshMenu() {
  const path = location.hash.slice(1) || '/';
  if (!routes.find(r => r.re.test(path))?.menu) return;
  if (document.querySelector('.modal-back') || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)) return;
  const y = window.scrollY;
  render();
  window.scrollTo(0, y);
}

window.addEventListener('hashchange', render);
