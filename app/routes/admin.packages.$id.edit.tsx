import { Form, Link, redirect, data } from "react-router";
import type { Route } from "./+types/admin.packages.$id.edit";
import { getPackageById, adminUpdatePackage, requireAdmin } from "~/lib/admin.server";
import { setPackageGallery, syncStandardPackageOption } from "~/lib/packages.server";
import { packages } from "~/db/schema";
import { resolveAdminSlug } from "~/lib/slug.server";
import { CategorySubcategoryFields } from "~/components/category-subcategory-fields";
import { ImageUploadField } from "~/components/image-upload-field";
import { GalleryUploadField } from "~/components/gallery-upload-field";
import { r2PublicUrl } from "~/lib/images.server";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/badge";

export function meta({ loaderData }: Route.MetaArgs) {
  return [{ title: loaderData ? `Edit ${loaderData.package.title} — Tripshor Admin` : "Tripshor" }];
}

function linesToJson(text: string, fields: string[]): string | undefined {
  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) return undefined;
  return JSON.stringify(
    lines.map((line) => {
      const parts = line.split("::").map((p) => p.trim());
      const entry: Record<string, string> = {};
      fields.forEach((f, i) => {
        if (parts[i]) entry[f] = parts[i];
      });
      return entry;
    }),
  );
}

function jsonToLines(json: string | null, fields: string[]): string {
  if (!json) return "";
  try {
    const items = JSON.parse(json) as Record<string, string>[];
    return items.map((item) => fields.map((f) => item[f] ?? "").join(" :: ")).join("\n");
  } catch {
    return "";
  }
}

export async function loader({ request, params }: Route.LoaderArgs) {
  await requireAdmin(request);
  const result = await getPackageById(params.id);
  if (!result) throw new Response("Not found", { status: 404 });
  return {
    ...result,
    coverImageUrl: r2PublicUrl(result.package.coverImageKey),
    galleryImages: result.gallery.map((g) => ({ key: g.objectKey, url: r2PublicUrl(g.objectKey) })),
  };
}

export async function action({ request, params }: Route.ActionArgs) {
  await requireAdmin(request);
  const form = await request.formData();
  const intent = String(form.get("intent") ?? "save");

  if (intent === "publish" || intent === "unpublish" || intent === "archive") {
    const status = intent === "publish" ? "published" : intent === "unpublish" ? "draft" : "archived";
    await adminUpdatePackage(params.id, { status });
    return redirect(`/admin/packages/${params.id}/edit`);
  }

  const title = String(form.get("title") ?? "").trim();
  const destination = String(form.get("destination") ?? "").trim();
  const category = String(form.get("category") ?? "").trim();
  const subcategory = String(form.get("subcategory") ?? "").trim();
  const summary = String(form.get("summary") ?? "").trim();
  const description = String(form.get("description") ?? "").trim();
  const coverImageKey = String(form.get("coverImageKey") ?? "").trim();
  const priceOnRequest = form.get("priceOnRequest") === "on";
  const priceDollars = priceOnRequest ? 0 : Number(form.get("price") ?? 0);
  const duration = String(form.get("duration") ?? "").trim() || undefined;
  const highlights = String(form.get("highlights") ?? "").trim();
  const itinerary = String(form.get("itinerary") ?? "").trim();
  const costIncludes = String(form.get("costIncludes") ?? "").trim();
  const costExcludes = String(form.get("costExcludes") ?? "").trim();
  const overviewFacts = linesToJson(String(form.get("overviewFacts") ?? ""), ["label", "value"]);
  const faqs = linesToJson(String(form.get("faqs") ?? ""), ["question", "answer"]);
  const extraServices = linesToJson(String(form.get("extraServices") ?? ""), [
    "name",
    "price",
    "suffix",
  ]);

  if (
    !title ||
    !destination ||
    !category ||
    (!priceOnRequest && (Number.isNaN(priceDollars) || priceDollars <= 0))
  ) {
    return data(
      {
        error:
          "Title, destination, and category are required, and price must be a positive number unless 'Inquire for pricing' is checked.",
      },
      { status: 400 },
    );
  }

  const slugResult = await resolveAdminSlug(
    packages,
    packages.id,
    packages.slug,
    params.id,
    String(form.get("slug") ?? ""),
  );
  if (slugResult.error) return data({ error: slugResult.error }, { status: 400 });

  const basePriceCents = Math.round(priceDollars * 100);
  await adminUpdatePackage(params.id, {
    title,
    slug: slugResult.slug,
    destination,
    category,
    subcategory: subcategory || undefined,
    summary,
    description,
    coverImageKey,
    basePriceCents,
    duration,
    highlights: highlights || undefined,
    itinerary: itinerary || undefined,
    costIncludes: costIncludes || undefined,
    costExcludes: costExcludes || undefined,
    overviewFacts,
    faqs,
    extraServices,
  });
  await syncStandardPackageOption(params.id, basePriceCents, "USD");

  const galleryImageKeys = form.getAll("galleryImageKeys").map(String).filter(Boolean);
  await setPackageGallery(params.id, galleryImageKeys);

  return redirect(`/admin/packages/${params.id}/edit`);
}

export default function AdminPackageEdit({ loaderData, actionData }: Route.ComponentProps) {
  const { package: pkg, coverImageUrl, galleryImages } = loaderData;
  const error = (actionData as { error?: string } | undefined)?.error;

  return (
    <div className="mx-auto max-w-2xl">
      <Link to="/admin/packages" className="mb-4 inline-block text-sm text-gray-500 hover:underline">
        &larr; Back to packages
      </Link>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Edit package</CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant={pkg.status === "published" ? "default" : "secondary"}>
              {pkg.status}
            </Badge>
            <Form method="post">
              <input
                type="hidden"
                name="intent"
                value={pkg.status === "published" ? "unpublish" : "publish"}
              />
              <Button type="submit" size="sm" variant="outline">
                {pkg.status === "published" ? "Unpublish" : "Publish"}
              </Button>
            </Form>
            {pkg.status !== "archived" ? (
              <Form method="post">
                <input type="hidden" name="intent" value="archive" />
                <Button type="submit" size="sm" variant="outline">
                  Archive
                </Button>
              </Form>
            ) : null}
          </div>
        </CardHeader>
        <CardContent>
          <Form method="post" className="space-y-4">
            <input type="hidden" name="intent" value="save" />
            {error ? <p className="text-sm text-red-600">{error}</p> : null}

            <div>
              <Label htmlFor="title">Title</Label>
              <Input id="title" name="title" defaultValue={pkg.title} required />
            </div>

            <div>
              <Label htmlFor="slug">Slug</Label>
              <Input id="slug" name="slug" defaultValue={pkg.slug} required />
              <p className="mt-1 text-xs text-gray-500">Public URL: /packages/{pkg.slug}</p>
            </div>

            <div>
              <Label htmlFor="summary">Short summary</Label>
              <Input id="summary" name="summary" defaultValue={pkg.summary ?? ""} />
            </div>

            <CategorySubcategoryFields
              defaultCategory={pkg.category}
              defaultSubcategory={pkg.subcategory ?? undefined}
            />

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="price">Base price (USD)</Label>
                <Input
                  id="price"
                  name="price"
                  type="number"
                  min={0}
                  step="0.01"
                  defaultValue={(pkg.basePriceCents / 100).toString()}
                  disabled={pkg.basePriceCents === 0}
                />
                <label className="mt-2 flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <input
                    type="checkbox"
                    name="priceOnRequest"
                    defaultChecked={pkg.basePriceCents === 0}
                    onChange={(e) => {
                      const priceInput = document.getElementById("price") as HTMLInputElement | null;
                      if (priceInput) priceInput.disabled = e.target.checked;
                    }}
                    className="h-4 w-4 accent-orange-600"
                  />
                  Inquire for pricing (no fixed price shown to customers)
                </label>
              </div>
              <div>
                <Label htmlFor="duration">Duration</Label>
                <Input
                  id="duration"
                  name="duration"
                  placeholder="e.g. 1 Day, 5 Hours, 15 Days"
                  defaultValue={pkg.duration ?? ""}
                />
              </div>
            </div>

            {coverImageUrl ? (
              <div>
                <Label className="mb-1 block">Current cover image</Label>
                <img
                  src={coverImageUrl}
                  alt={pkg.title}
                  className="h-32 w-full rounded-lg object-cover"
                />
              </div>
            ) : null}

            <ImageUploadField
              name="coverImageKey"
              label={pkg.coverImageKey ? "Replace cover image" : "Cover image"}
              folder="packages"
              shape="rect"
              defaultKey={pkg.coverImageKey ?? undefined}
            />

            <GalleryUploadField
              name="galleryImageKeys"
              folder="packages"
              label="Gallery photos (shown in the package photo grid)"
              defaultImages={galleryImages}
            />

            <div>
              <Label htmlFor="description">Overview / description</Label>
              <Textarea
                id="description"
                name="description"
                rows={4}
                defaultValue={pkg.description ?? ""}
              />
            </div>

            <div>
              <Label htmlFor="highlights">Highlights (one per line)</Label>
              <Textarea id="highlights" name="highlights" rows={3} defaultValue={pkg.highlights ?? ""} />
            </div>

            <div>
              <Label htmlFor="itinerary">Detailed itinerary (one day per line)</Label>
              <Textarea id="itinerary" name="itinerary" rows={4} defaultValue={pkg.itinerary ?? ""} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="costIncludes">Cost includes (one per line)</Label>
                <Textarea
                  id="costIncludes"
                  name="costIncludes"
                  rows={4}
                  defaultValue={pkg.costIncludes ?? ""}
                />
              </div>
              <div>
                <Label htmlFor="costExcludes">Cost excludes (one per line)</Label>
                <Textarea
                  id="costExcludes"
                  name="costExcludes"
                  rows={4}
                  defaultValue={pkg.costExcludes ?? ""}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="overviewFacts">
                Overview facts (one per line, "Label :: Value")
              </Label>
              <Textarea
                id="overviewFacts"
                name="overviewFacts"
                rows={3}
                placeholder={"Trip Grade :: Easy\nBest Season :: All Season"}
                defaultValue={jsonToLines(pkg.overviewFacts, ["label", "value"])}
              />
            </div>

            <div>
              <Label htmlFor="faqs">
                Frequently asked questions (one per line, "Question :: Answer")
              </Label>
              <Textarea
                id="faqs"
                name="faqs"
                rows={4}
                placeholder={"Is it guaranteed to encounter wildlife? :: Not for some specific species."}
                defaultValue={jsonToLines(pkg.faqs, ["question", "answer"])}
              />
            </div>

            <div>
              <Label htmlFor="extraServices">
                Extra services / addons (one per line, "Name :: Price :: Suffix")
              </Label>
              <Textarea
                id="extraServices"
                name="extraServices"
                rows={4}
                placeholder={"Airport transfers :: 25 :: person"}
                defaultValue={jsonToLines(pkg.extraServices, ["name", "price", "suffix"])}
              />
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
