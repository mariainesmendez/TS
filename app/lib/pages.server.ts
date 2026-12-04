import { and, desc, eq } from "drizzle-orm";
import { getDb } from "~/db/client";
import { pages } from "~/db/schema";
import { sanitizeHtml } from "~/lib/sanitize-html.server";

export async function listPages() {
  const db = getDb();
  return db.select().from(pages).orderBy(desc(pages.createdAt));
}

export async function getPageById(id: string) {
  const db = getDb();
  return db.query.pages.findFirst({ where: eq(pages.id, id) });
}

export async function getPublishedPageBySlug(slug: string) {
  const db = getDb();
  return db.query.pages.findFirst({
    where: and(eq(pages.slug, slug), eq(pages.status, "published")),
  });
}

export async function createPage(input: {
  title: string;
  slug: string;
  content?: string;
  featuredImageKey?: string;
  status: "draft" | "published";
}) {
  const db = getDb();
  const id = crypto.randomUUID();
  const now = new Date();
  await db.insert(pages).values({
    id,
    title: input.title,
    slug: input.slug,
    content: input.content ? await sanitizeHtml(input.content) : input.content,
    featuredImageKey: input.featuredImageKey,
    status: input.status,
    createdAt: now,
    updatedAt: now,
  });
  return id;
}

export async function updatePage(
  id: string,
  input: Partial<{
    title: string;
    slug: string;
    content: string;
    featuredImageKey: string;
    status: "draft" | "published";
  }>,
) {
  const db = getDb();
  await db
    .update(pages)
    .set({
      ...input,
      content: input.content ? await sanitizeHtml(input.content) : input.content,
      updatedAt: new Date(),
    })
    .where(eq(pages.id, id));
}

export async function deletePage(id: string) {
  const db = getDb();
  await db.delete(pages).where(eq(pages.id, id));
}
