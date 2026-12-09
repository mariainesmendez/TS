export const SITE_URL = "https://tripshor.com";
export const SITE_NAME = "Tripshor";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Meta = any[];

export function buildMeta(input: {
  title: string;
  description: string;
  path: string;
  image?: string;
}): Meta {
  const url = `${SITE_URL}${input.path}`;
  const image = input.image ?? `${SITE_URL}/logo-red.webp`;

  return [
    { title: input.title },
    { name: "description", content: input.description },
    { tagName: "link", rel: "canonical", href: url },
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: SITE_NAME },
    { property: "og:title", content: input.title },
    { property: "og:description", content: input.description },
    { property: "og:url", content: url },
    { property: "og:image", content: image },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: input.title },
    { name: "twitter:description", content: input.description },
    { name: "twitter:image", content: image },
  ];
}

/** A MetaDescriptor entry that renders a <script type="application/ld+json"> tag. */
export function jsonLdMeta(data: Record<string, unknown> | Record<string, unknown>[]) {
  return { "script:ld+json": data };
}

/** Strips HTML tags and collapses whitespace, truncating to a meta-description-friendly length. */
export function stripHtmlForDescription(html: string, maxLength = 160): string {
  const text = html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 1).trimEnd()}…`;
}
