import { env } from "cloudflare:workers";

/**
 * Builds a public URL for an R2 object key. Returns null until R2 is
 * provisioned and R2_PUBLIC_URL is set, so callers can fall back to a
 * placeholder instead of rendering a broken image.
 */
export function r2PublicUrl(key: string | null | undefined): string | null {
  if (!key) return null;
  const base = (env as unknown as { R2_PUBLIC_URL?: string }).R2_PUBLIC_URL;
  if (!base) return null;
  return `${base.replace(/\/+$/, "")}/${key}`;
}
