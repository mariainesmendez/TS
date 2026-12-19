export const RECENTLY_VIEWED_COOKIE = "recently_viewed";
const MAX_ENTRIES = 8;
const MAX_AGE_SECONDS = 60 * 60 * 24 * 180; // 180 days — long-lived on purpose, so
// "Continue planning your trip" still works for a visitor who comes back weeks later.

export function parseRecentlyViewed(request: Request): string[] {
  const cookieHeader = request.headers.get("cookie") ?? "";
  const match = cookieHeader.match(/(?:^|;\s*)recently_viewed=([^;]+)/);
  if (!match) return [];
  try {
    const ids = JSON.parse(decodeURIComponent(match[1]));
    return Array.isArray(ids) ? ids.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

// Returns the Set-Cookie header value for recording `packageId` as the most
// recently viewed package, deduping and capping the list.
export function recordRecentlyViewedCookie(request: Request, packageId: string): string {
  const existing = parseRecentlyViewed(request);
  const updated = [packageId, ...existing.filter((id) => id !== packageId)].slice(0, MAX_ENTRIES);
  const value = encodeURIComponent(JSON.stringify(updated));
  return `${RECENTLY_VIEWED_COOKIE}=${value}; Path=/; Max-Age=${MAX_AGE_SECONDS}; SameSite=Lax`;
}
