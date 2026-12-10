import { Form, redirect, data } from "react-router";
import type { Route } from "./+types/admin.journal.new";
import { journalCategoriesApi, createPost } from "~/lib/journal.server";
import { requireAdmin } from "~/lib/admin.server";
import { slugify } from "~/lib/vendor.server";
import { getDb } from "~/db/client";
import { journalPosts } from "~/db/schema";
import { eq } from "drizzle-orm";
import { ImageUploadField } from "~/components/image-upload-field";
import { RichTextEditor } from "~/components/rich-text-editor";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";
import { Button } from "~/components/ui/button";

export function meta() {
  return [{ title: "Add New Journal Post — Tripshor Admin" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  const categories = await journalCategoriesApi.list();
  return { categories };
}

export async function action({ request }: Route.ActionArgs) {
  await requireAdmin(request);
  const form = await request.formData();
  const title = String(form.get("title") ?? "").trim();
  const excerpt = String(form.get("excerpt") ?? "").trim();
  const content = String(form.get("content") ?? "").trim();
  const featuredImageKey = String(form.get("featuredImageKey") ?? "").trim();
  const categoryId = String(form.get("categoryId") ?? "").trim();
  const authorName = String(form.get("authorName") ?? "").trim();
  const status = String(form.get("status") ?? "draft") as "draft" | "published";

  if (!title) {
    return data({ error: "Title is required." }, { status: 400 });
  }

  let slug = slugify(title);
  const db = getDb();
  const existing = await db.query.journalPosts.findFirst({ where: eq(journalPosts.slug, slug) });
  if (existing) {
    slug = `${slug}-${crypto.randomUUID().slice(0, 6)}`;
  }

  const id = await createPost({
    title,
    slug,
    excerpt: excerpt || undefined,
    content: content || undefined,
    featuredImageKey: featuredImageKey || undefined,
    categoryId: categoryId || undefined,
    authorName: authorName || undefined,
    status,
  });

  return redirect(`/admin/journal/${id}/edit`);
}

export default function AdminJournalNew({ loaderData, actionData }: Route.ComponentProps) {
  const error = (actionData as { error?: string } | undefined)?.error;

  return (
    <div className="mx-auto max-w-3xl">
      <Card>
        <CardHeader>
          <CardTitle>Add New Journal Post</CardTitle>
        </CardHeader>
        <CardContent>
          <Form method="post" className="space-y-4">
            {error ? <p className="text-sm text-red-600">{error}</p> : null}

            <div>
              <Label htmlFor="title">Title</Label>
              <Input id="title" name="title" required />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="categoryId">Category</Label>
                <select
                  id="categoryId"
                  name="categoryId"
                  defaultValue=""
                  className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
                >
                  <option value="">None</option>
                  {loaderData.categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="authorName">Author</Label>
                <Input id="authorName" name="authorName" placeholder="Tripshor Team" />
              </div>
            </div>

            <div>
              <Label htmlFor="excerpt">Excerpt (shown on the Journal listing)</Label>
              <Textarea id="excerpt" name="excerpt" rows={2} />
            </div>

            <ImageUploadField
              name="featuredImageKey"
              label="Featured image"
              folder="journal"
              shape="rect"
            />

            <div>
              <Label className="mb-1 block">Content</Label>
              <RichTextEditor name="content" />
            </div>

            <div>
              <Label htmlFor="status">Status</Label>
              <select
                id="status"
                name="status"
                defaultValue="draft"
                className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>

            <Button type="submit" className="w-full">
              Create post
            </Button>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
