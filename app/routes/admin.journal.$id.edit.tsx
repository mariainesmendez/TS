import { Form, Link, redirect, data } from "react-router";
import type { Route } from "./+types/admin.journal.$id.edit";
import { journalCategoriesApi, getPostById, updatePost } from "~/lib/journal.server";
import { requireAdmin } from "~/lib/admin.server";
import { r2PublicUrl } from "~/lib/images.server";
import { journalPosts } from "~/db/schema";
import { resolveAdminSlug } from "~/lib/slug.server";
import { ImageUploadField } from "~/components/image-upload-field";
import { RichTextEditor } from "~/components/rich-text-editor";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";
import { Button } from "~/components/ui/button";

export function meta({ loaderData }: Route.MetaArgs) {
  return [{ title: loaderData ? `Edit ${loaderData.post.title} — Tripshor Admin` : "Tripshor" }];
}

export async function loader({ request, params }: Route.LoaderArgs) {
  await requireAdmin(request);
  const [post, categories] = await Promise.all([
    getPostById(params.id),
    journalCategoriesApi.list(),
  ]);
  if (!post) throw new Response("Not found", { status: 404 });
  return {
    post: { ...post, featuredImageUrl: r2PublicUrl(post.featuredImageKey) },
    categories,
  };
}

export async function action({ request, params }: Route.ActionArgs) {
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

  const slugResult = await resolveAdminSlug(
    journalPosts,
    journalPosts.id,
    journalPosts.slug,
    params.id,
    String(form.get("slug") ?? ""),
  );
  if (slugResult.error) return data({ error: slugResult.error }, { status: 400 });

  await updatePost(params.id, {
    title,
    slug: slugResult.slug,
    excerpt: excerpt || undefined,
    content: content || undefined,
    featuredImageKey: featuredImageKey || undefined,
    categoryId: categoryId || undefined,
    authorName: authorName || undefined,
    status,
  });

  return redirect(`/admin/journal/${params.id}/edit`);
}

export default function AdminJournalEdit({ loaderData, actionData }: Route.ComponentProps) {
  const { post, categories } = loaderData;
  const error = (actionData as { error?: string } | undefined)?.error;

  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/admin/journal" className="mb-4 inline-block text-sm text-gray-500 hover:underline">
        &larr; Back to journal
      </Link>
      <Card>
        <CardHeader>
          <CardTitle>Edit journal post</CardTitle>
        </CardHeader>
        <CardContent>
          <Form method="post" className="space-y-4">
            {error ? <p className="text-sm text-red-600">{error}</p> : null}

            <div>
              <Label htmlFor="title">Title</Label>
              <Input id="title" name="title" defaultValue={post.title} required />
            </div>

            <div>
              <Label htmlFor="slug">Slug</Label>
              <Input id="slug" name="slug" defaultValue={post.slug} required />
              <p className="mt-1 text-xs text-gray-500">Public URL: /journal/{post.slug}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="categoryId">Category</Label>
                <select
                  id="categoryId"
                  name="categoryId"
                  defaultValue={post.categoryId ?? ""}
                  className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
                >
                  <option value="">None</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="authorName">Author</Label>
                <Input id="authorName" name="authorName" defaultValue={post.authorName ?? ""} />
              </div>
            </div>

            <div>
              <Label htmlFor="excerpt">Excerpt (shown on the Journal listing)</Label>
              <Textarea id="excerpt" name="excerpt" rows={2} defaultValue={post.excerpt ?? ""} />
            </div>

            {post.featuredImageUrl ? (
              <div>
                <Label className="mb-1 block">Current featured image</Label>
                <img
                  src={post.featuredImageUrl}
                  alt={post.title}
                  className="h-32 w-full rounded-lg object-cover"
                />
              </div>
            ) : null}

            <ImageUploadField
              name="featuredImageKey"
              label={post.featuredImageUrl ? "Replace featured image" : "Featured image"}
              folder="journal"
              shape="rect"
              defaultKey={post.featuredImageKey ?? undefined}
            />

            <div>
              <Label className="mb-1 block">Content</Label>
              <RichTextEditor name="content" defaultValue={post.content ?? ""} />
            </div>

            <div>
              <Label htmlFor="status">Status</Label>
              <select
                id="status"
                name="status"
                defaultValue={post.status}
                className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>

            <Button type="submit" className="w-full">
              Save changes
            </Button>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
