/**
 * Resolves public asset paths cleanly both at root ("/") and under a GitHub Pages
 * subpath ("/aura-beauty-concept/").
 */
export function assetUrl(path: string): string {
  if (!path || /^(https?:|data:|blob:)/.test(path)) {
    return path;
  }
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = path.replace(/^\/+/, '');
  return `${normalizedBase}${cleanPath}`;
}
