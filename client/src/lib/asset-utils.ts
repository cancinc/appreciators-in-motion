// Utility for base-aware asset URLs in GitHub Pages deployment
export function getAssetUrl(path: string): string {
  const baseUrl = import.meta.env.BASE_URL || '/';
  return `${baseUrl}${path}`;
}

// Helper for attached assets
export function getAttachedAssetUrl(filename: string): string {
  return getAssetUrl(`attached_assets/${filename}`);
}

// Helper for static assets
export function getStaticAssetUrl(filename: string): string {
  return getAssetUrl(`attached_assets/static_assets/${filename}`);
}