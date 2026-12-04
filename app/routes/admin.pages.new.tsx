import { Form, redirect, data } from "react-router";
import type { Route } from "./+types/admin.pages.new";
import { createPage } from "~/lib/pages.server";
import { requireAdmin } from "~/lib/admin.server";
import { slugify } from "~/lib/vendor.server";
import { getDb } from "~/db/client";
import { pages } from "~/db/schema";
import { eq } from "drizzle-orm";
import { ImageUploadField } from "~/components/image-upload-field";
import { RichTextEditor } from "~/components/rich-text-editor";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Button } from "~/components/ui/button";

export function meta() {
  return [{ title: "Add New Page — Tripshor Admin" }];
}

export async function action({ request }: Route.ActionArgs) {
  await requireAdmin(request);
  const form = await request.formData();
  const title = String(form.get("title") ?? "").trim();
  const content = String(form.get("content") ?? "").trim();
  const featuredImageKey = String(form.get("featuredImageKey") ?? "").trim();
  const status = String(form.get("status") ?? "draft") as "draft" | "published";

  if (!title) {
    return data({ error: "Title is required." }, { status: 400 });
  }

  let slug = slugify(title);
  const db = getDb();
  const existing = await db.query.pages.findFirst({ where: eq(pages.slug, slug) });
  if (existing) {
    slug = `${slug}-${crypto.randomUUID().slice(0, 6)}`;
  }

  const id = await createPage({
    title,
    slug,
    content: content || undefined,
    featuredImageKey: featuredImageKey || undefined,
    status,
  });

  return redirect(`/admin/pages/${id}/edit`);
}

export default function AdminPageNew({ actionData }: Route.ComponentProps) {
  const error = (actionData as { error?: string } | undefined)?.error;

  return (
    <div className="mx-auto max-w-3xl">
      <Card>
        <CardHeader>
          <CardTitle>Add New Page</CardTitle>
        </CardHeader>
        <CardContent>
          <Form method="post" className="space-y-4">
            {error ? <p className="text-sm text-red-600">{error}</p> : null}

            <div>
              <Label htmlFor="title">Title</Label>
              <Input id="title" name="title" required />
            </div>

            <ImageUploadField
              name="featuredImageKey"
              label="Featured image"
              folder="pages"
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
              Create page
            </Button>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
