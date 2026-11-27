// Builds a link that works both locally (base "/") and on GitHub Pages
// (base "/<repo-name>/").
export function url(path = '') {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const clean = path.replace(/^\//, '');
  return `${base}/${clean}`;
}
