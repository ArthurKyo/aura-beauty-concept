/**
 * Resolves public asset paths cleanly both at root ("/") and under a GitHub Pages
 * subpath ("/aura-beauty-concept/"). Strictly idempotent: calling assetUrl() twice
 * on an already-prefixed path never duplicates the base segment.
 */
export function assetUrl(path: string): string {
  if (!path || /^(https?:|data:|blob:)/.test(path)) {
    return path;
  }
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;

  if (normalizedBase !== '/' && path.startsWith(normalizedBase)) {
    return path;
  }

  const cleanPath = path.replace(/^\/+/, '');
  return `${normalizedBase}${cleanPath}`;
}
