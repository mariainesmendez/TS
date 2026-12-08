import { env } from "cloudflare:workers";

/**
 * Builds a public URL for an R2 object key. Returns null until R2 is
 * provisioned and R2_PUBLIC_URL is set, so callers can fall back to a
 * placeholder instead of rendering a broken image.
 *
 * Some rows (e.g. the bulk XML import) store a full external image URL in
 * this column instead of an R2 key — pass those through unchanged rather
 * than prefixing them with the R2 base.
 */
export function r2PublicUrl(key: string | null | undefined): string | null {
  if (!key) return null;
  if (/^https?:\/\//i.test(key)) return key;
  const base = (env as unknown as { R2_PUBLIC_URL?: string }).R2_PUBLIC_URL;
  if (!base) return null;
  return `${base.replace(/\/+$/, "")}/${key}`;
}

/** Maps a list of rows that have a `coverImageKey`, adding a resolved `coverImageUrl`. */
export function withCoverImageUrl<T extends { coverImageKey: string | null }>(
  rows: T[],
): (T & { coverImageUrl: string | null })[] {
  return rows.map((row) => ({ ...row, coverImageUrl: r2PublicUrl(row.coverImageKey) }));
}
