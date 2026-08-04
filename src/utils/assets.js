/**
 * Helper to get proper asset URLs respecting Vite's BASE_URL (e.g. for GitHub Pages deployment)
 */
export function getAssetUrl(path) {
  if (!path) return `${import.meta.env.BASE_URL}images/hero-banner.jpg`;
  if (path.startsWith("http://") || path.startsWith("https://") || path.startsWith("data:")) {
    return path;
  }
  const cleanPath = path.startsWith("/") ? path.slice(1) : path;
  const baseUrl = import.meta.env.BASE_URL || "/";
  const prefix = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  return `${prefix}${cleanPath}`;
}
