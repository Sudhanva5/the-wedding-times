// Public origin of the site, used for absolute URLs in link previews and calendar files.
// Set NEXT_PUBLIC_SITE_URL in production. Railway also exposes RAILWAY_PUBLIC_DOMAIN once a domain exists.
function resolveSiteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.RAILWAY_PUBLIC_DOMAIN) return `https://${process.env.RAILWAY_PUBLIC_DOMAIN}`;
  return `http://localhost:${process.env.PORT ?? 3000}`;
}

export const SITE_URL = resolveSiteUrl().replace(/\/+$/, "");
