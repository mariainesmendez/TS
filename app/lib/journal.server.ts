import { and, desc, eq } from "drizzle-orm";
import { getDb } from "~/db/client";
import { journalCategories, journalPosts } from "~/db/schema";
import { sanitizeHtml } from "~/lib/sanitize-html.server";

export const journalCategoriesApi = {
  list: () => getDb().select().from(journalCategories).orderBy(journalCategories.name),
  async create(input: { name: string; slug: string; description?: string }) {
    await getDb()
      .insert(journalCategories)
      .values({ id: crypto.randomUUID(), ...input, createdAt: new Date() });
  },
  async update(id: string, input: Partial<{ name: string; slug: string; description: string }>) {
    await getDb().update(journalCategories).set(input).where(eq(journalCategories.id, id));
  },
  async remove(id: string) {
    await getDb().delete(journalCategories).where(eq(journalCategories.id, id));
  },
  getBySlug: (slug: string) =>
    getDb().query.journalCategories.findFirst({ where: eq(journalCategories.slug, slug) }),
};

export async function listPostsForAdmin() {
  return getDb().select().from(journalPosts).orderBy(desc(journalPosts.createdAt));
}

export async function listPublishedPosts(categoryId?: string) {
  const db = getDb();
  const conditions = [eq(journalPosts.status, "published")];
  if (categoryId) conditions.push(eq(journalPosts.categoryId, categoryId));
  return db
    .select()
    .from(journalPosts)
    .where(and(...conditions))
    .orderBy(desc(journalPosts.publishedAt));
}

export async function getPostById(id: string) {
  return getDb().query.journalPosts.findFirst({ where: eq(journalPosts.id, id) });
}

export async function getPublishedPostBySlug(slug: string) {
  return getDb().query.journalPosts.findFirst({
    where: and(eq(journalPosts.slug, slug), eq(journalPosts.status, "published")),
  });
}

export async function createPost(input: {
  title: string;
  slug: string;
  excerpt?: string;
  content?: string;
  featuredImageKey?: string;
  categoryId?: string;
  authorName?: string;
  status: "draft" | "published";
}) {
  const id = crypto.randomUUID();
  const now = new Date();
  await getDb()
    .insert(journalPosts)
    .values({
      id,
      ...input,
      content: input.content ? await sanitizeHtml(input.content) : input.content,
      publishedAt: input.status === "published" ? now : null,
      createdAt: now,
      updatedAt: now,
    });
  return id;
}

export async function updatePost(
  id: string,
  input: Partial<{
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    featuredImageKey: string;
    categoryId: string;
    authorName: string;
    status: "draft" | "published";
  }>,
) {
  const db = getDb();
  const patch: typeof input & { updatedAt: Date; publishedAt?: Date } = {
    ...input,
    content: input.content ? await sanitizeHtml(input.content) : input.content,
    updatedAt: new Date(),
  };
  if (input.status === "published") {
    const existing = await getPostById(id);
    if (existing && !existing.publishedAt) patch.publishedAt = new Date();
  }
  await db.update(journalPosts).set(patch).where(eq(journalPosts.id, id));
}

export async function deletePost(id: string) {
  await getDb().delete(journalPosts).where(eq(journalPosts.id, id));
}
