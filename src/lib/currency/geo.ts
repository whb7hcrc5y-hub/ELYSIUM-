/**
 * Country detection from edge/CDN headers. Works on Vercel, Cloudflare and
 * CloudFront out of the box; returns null locally or behind unknown proxies.
 */
const COUNTRY_HEADERS = ["x-vercel-ip-country", "cf-ipcountry", "cloudfront-viewer-country"] as const;

export function countryFromHeaders(headers: Headers): string | null {
  for (const name of COUNTRY_HEADERS) {
    const value = headers.get(name);
    if (value && value !== "XX" && value !== "T1") return value.toUpperCase();
  }
  return null;
}
