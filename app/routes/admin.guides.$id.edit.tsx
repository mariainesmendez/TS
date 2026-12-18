import { Form, Link, redirect, data } from "react-router";
import type { Route } from "./+types/admin.guides.$id.edit";
import { getGuideById, adminUpdateGuide, requireAdmin } from "~/lib/admin.server";
import { r2PublicUrl } from "~/lib/images.server";
import { guides } from "~/db/schema";
import { resolveAdminSlug } from "~/lib/slug.server";
import { ImageUploadField } from "~/components/image-upload-field";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/badge";
import { UsersIcon } from "~/components/icons";

export function meta({ loaderData }: Route.MetaArgs) {
  return [{ title: loaderData ? `Edit ${loaderData.guide.name} — Tripshor Admin` : "Tripshor" }];
}

export async function loader({ request, params }: Route.LoaderArgs) {
  await requireAdmin(request);
  const guide = await getGuideById(params.id);
  if (!guide) throw new Response("Not found", { status: 404 });
  return { guide: { ...guide, photoUrl: r2PublicUrl(guide.photoKey) } };
}

export async function action({ request, params }: Route.ActionArgs) {
  await requireAdmin(request);
  const form = await request.formData();
  const name = String(form.get("name") ?? "").trim();
  const type = String(form.get("type") ?? "").trim();
  const category = String(form.get("category") ?? "").trim();
  const gender = String(form.get("gender") ?? "").trim();
  const bio = String(form.get("bio") ?? "").trim();
  const languages = String(form.get("languages") ?? "").trim();
  const expertise = String(form.get("expertise") ?? "").trim();
  const yearsExperience = Number(form.get("yearsExperience") ?? 0) || undefined;
  const photoKey = String(form.get("photoKey") ?? "").trim();
  const contactEmail = String(form.get("contactEmail") ?? "").trim();
  const contactPhone = String(form.get("contactPhone") ?? "").trim();

  if (
    !name ||
    !["guide", "porter", "guide_porter"].includes(type) ||
    !["tour_guide", "trekking_guide", "climbing_guide"].includes(category) ||
    !["male", "female"].includes(gender) ||
    !bio ||
    !languages ||
    !expertise ||
    !contactEmail
  ) {
    return data({ error: "Please fill in all required fields." }, { status: 400 });
  }

  const slugResult = await resolveAdminSlug(
    guides,
    guides.id,
    guides.slug,
    params.id,
    String(form.get("slug") ?? ""),
  );
  if (slugResult.error) return data({ error: slugResult.error }, { status: 400 });

  await adminUpdateGuide(params.id, {
    name,
    slug: slugResult.slug,
    type: type as "guide" | "porter" | "guide_porter",
    category: category as "tour_guide" | "trekking_guide" | "climbing_guide",
    gender: gender as "male" | "female",
    bio,
    languages,
    expertise,
    yearsExperience,
    photoKey: photoKey || undefined,
    contactEmail,
    contactPhone: contactPhone || undefined,
  });

  return redirect("/admin/guides");
}

const TYPE_LABELS: Record<string, string> = {
  guide: "Guide",
  porter: "Porter",
  guide_porter: "Guide + Porter",
};

export default function AdminGuideEdit({ loaderData, actionData }: Route.ComponentProps) {
  const { guide } = loaderData;
  const error = (actionData as { error?: string } | undefined)?.error;
  const photoUrl = guide.photoUrl;

  return (
    <div className="mx-auto max-w-lg">
      <Link to="/admin/guides" className="mb-4 inline-block text-sm text-gray-500 hover:underline">
        &larr; Back to guides
      </Link>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Edit guide / porter profile</CardTitle>
          <Badge
            variant={
              guide.status === "approved"
                ? "default"
                : guide.status === "pending"
                  ? "secondary"
                  : "destructive"
            }
          >
            {guide.status}
          </Badge>
        </CardHeader>
        <CardContent>
          <Form method="post" className="space-y-4">
            {error ? <p className="text-sm text-red-600">{error}</p> : null}

            <div>
              <Label className="mb-1 block">Current photo</Label>
              <div className="h-16 w-16 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                {photoUrl ? (
                  <img src={photoUrl} alt={guide.name} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <UsersIcon className="h-6 w-6 text-gray-300" />
                  </div>
                )}
              </div>
            </div>

            <ImageUploadField name="photoKey" label="Replace photo" />

            <div>
              <Label htmlFor="name">Full name</Label>
              <Input id="name" name="name" defaultValue={guide.name} required />
            </div>

            <div>
              <Label htmlFor="slug">Slug</Label>
              <Input id="slug" name="slug" defaultValue={guide.slug ?? ""} required />
              <p className="mt-1 text-xs text-gray-500">Public URL: /guides/{guide.slug}</p>
            </div>

            <div>
              <Label htmlFor="type">Type</Label>
              <select
                id="type"
                name="type"
                required
                defaultValue={guide.type}
                className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
              >
                <option value="guide">{TYPE_LABELS.guide}</option>
                <option value="porter">{TYPE_LABELS.porter}</option>
                <option value="guide_porter">{TYPE_LABELS.guide_porter}</option>
              </select>
            </div>

            <div>
              <Label htmlFor="category">Guide category</Label>
              <select
                id="category"
                name="category"
                required
                defaultValue={guide.category}
                className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
              >
                <option value="tour_guide">Tour Guide</option>
                <option value="trekking_guide">Trekking Guide</option>
                <option value="climbing_guide">Climbing Guide</option>
              </select>
            </div>

            <div>
              <Label htmlFor="gender">Gender</Label>
              <select
                id="gender"
                name="gender"
                required
                defaultValue={guide.gender}
                className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>

            <div>
              <Label htmlFor="languages">Languages spoken</Label>
              <Input id="languages" name="languages" defaultValue={guide.languages} required />
            </div>

            <div>
              <Label htmlFor="expertise">Expert at</Label>
              <Input id="expertise" name="expertise" defaultValue={guide.expertise} required />
            </div>

            <div>
              <Label htmlFor="yearsExperience">Years of experience</Label>
              <Input
                id="yearsExperience"
                name="yearsExperience"
                type="number"
                min={0}
                defaultValue={guide.yearsExperience ?? ""}
              />
            </div>

            <div>
              <Label htmlFor="bio">About</Label>
              <Textarea id="bio" name="bio" rows={4} defaultValue={guide.bio} required />
            </div>

            <div>
              <Label htmlFor="contactEmail">Contact email</Label>
              <Input
                id="contactEmail"
                name="contactEmail"
                type="email"
                defaultValue={guide.contactEmail ?? ""}
                required
              />
            </div>

            <div>
              <Label htmlFor="contactPhone">Contact phone</Label>
              <Input id="contactPhone" name="contactPhone" defaultValue={guide.contactPhone ?? ""} />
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
