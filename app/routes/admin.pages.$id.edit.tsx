import { Form, Link, redirect, data } from "react-router";
import type { Route } from "./+types/admin.pages.$id.edit";
import { getPageById, updatePage } from "~/lib/pages.server";
import { requireAdmin } from "~/lib/admin.server";
import { r2PublicUrl } from "~/lib/images.server";
import { pages } from "~/db/schema";
import { resolveAdminSlug } from "~/lib/slug.server";

// Pages are served at the site root (/:slug), so a slug that collides with
// another top-level route would make the page unreachable (the named route
// always wins over the catch-all).
const RESERVED_SLUGS = new Set([
  "flights",
  "hotels",
  "transport",
  "transports",
  "trip-planner",
  "packages",
  "journal",
  "community",
  "guides",
  "login",
  "signup",
  "account",
  "bookings",
  "search",
  "vendor",
  "admin",
  "api",
  "wishlist",
  "currency",
  "car-rentals",
  "airport-transfers",
  "heli-tour",
]);
import { ImageUploadField } from "~/components/image-upload-field";
import { RichTextEditor } from "~/components/rich-text-editor";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Button } from "~/components/ui/button";

export function meta({ loaderData }: Route.MetaArgs) {
  return [{ title: loaderData ? `Edit ${loaderData.page.title} — Tripshor Admin` : "Tripshor" }];
}

export async function loader({ request, params }: Route.LoaderArgs) {
  await requireAdmin(request);
  const page = await getPageById(params.id);
  if (!page) throw new Response("Not found", { status: 404 });
  return { page: { ...page, featuredImageUrl: r2PublicUrl(page.featuredImageKey) } };
}

export async function action({ request, params }: Route.ActionArgs) {
  await requireAdmin(request);
  const form = await request.formData();
  const title = String(form.get("title") ?? "").trim();
  const content = String(form.get("content") ?? "").trim();
  const featuredImageKey = String(form.get("featuredImageKey") ?? "").trim();
  const status = String(form.get("status") ?? "draft") as "draft" | "published";

  if (!title) {
    return data({ error: "Title is required." }, { status: 400 });
  }

  const slugResult = await resolveAdminSlug(
    pages,
    pages.id,
    pages.slug,
    params.id,
    String(form.get("slug") ?? ""),
  );
  if (slugResult.error) return data({ error: slugResult.error }, { status: 400 });
  if (RESERVED_SLUGS.has(slugResult.slug)) {
    return data({ error: `"${slugResult.slug}" is reserved for another section of the site.` }, { status: 400 });
  }

  await updatePage(params.id, {
    title,
    slug: slugResult.slug,
    content: content || undefined,
    featuredImageKey: featuredImageKey || undefined,
    status,
  });

  return redirect(`/admin/pages/${params.id}/edit`);
}

export default function AdminPageEdit({ loaderData, actionData }: Route.ComponentProps) {
  const { page } = loaderData;
  const error = (actionData as { error?: string } | undefined)?.error;

  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/admin/pages" className="mb-4 inline-block text-sm text-gray-500 hover:underline">
        &larr; Back to pages
      </Link>
      <Card>
        <CardHeader>
          <CardTitle>Edit page</CardTitle>
        </CardHeader>
        <CardContent>
          <Form method="post" className="space-y-4">
            {error ? <p className="text-sm text-red-600">{error}</p> : null}

            <div>
              <Label htmlFor="title">Title</Label>
              <Input id="title" name="title" defaultValue={page.title} required />
            </div>

            <div>
              <Label htmlFor="slug">Slug</Label>
              <Input id="slug" name="slug" defaultValue={page.slug} required />
              <p className="mt-1 text-xs text-gray-500">Public URL: /{page.slug}</p>
            </div>

            {page.featuredImageUrl ? (
              <div>
                <Label className="mb-1 block">Current featured image</Label>
                <img
                  src={page.featuredImageUrl}
                  alt={page.title}
                  className="h-32 w-full rounded-lg object-cover"
                />
              </div>
            ) : null}

            <ImageUploadField
              name="featuredImageKey"
              label={page.featuredImageUrl ? "Replace featured image" : "Featured image"}
              folder="pages"
              shape="rect"
              defaultKey={page.featuredImageKey ?? undefined}
            />

            <div>
              <Label className="mb-1 block">Content</Label>
              <RichTextEditor name="content" defaultValue={page.content ?? ""} />
            </div>

            <div>
              <Label htmlFor="status">Status</Label>
              <select
                id="status"
                name="status"
                defaultValue={page.status}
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
