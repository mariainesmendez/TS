import { Form, redirect, data } from "react-router";
import type { Route } from "./+types/vendor.packages.$id.edit";
import {
  requireVendor,
  getVendorPackage,
  updateVendorPackage,
} from "~/lib/vendor.server";
import { setPackageGallery, syncStandardPackageOption } from "~/lib/packages.server";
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
  return [{ title: loaderData ? `Edit ${loaderData.package.title} — Tripshor` : "Tripshor" }];
}

export async function loader({ request, params }: Route.LoaderArgs) {
  const { vendor } = await requireVendor(request);
  const result = await getVendorPackage(vendor.id, params.id);
  if (!result) throw new Response("Not found", { status: 404 });
  return {
    ...result,
    coverImageUrl: r2PublicUrl(result.package.coverImageKey),
    galleryImages: result.gallery.map((g) => ({ key: g.objectKey, url: r2PublicUrl(g.objectKey) })),
  };
}

export async function action({ request, params }: Route.ActionArgs) {
  const { vendor } = await requireVendor(request);
  const form = await request.formData();
  const intent = String(form.get("intent") ?? "save");

  // Becoming a vendor is self-serve (role flips to "vendor" immediately), so
  // admin approval is the only thing standing between a fresh sign-up and a
  // live listing on the public site. Unpublishing stays allowed regardless.
  if (intent === "publish" && vendor.status !== "approved") {
    return data(
      { error: "Your vendor account must be approved by Tripshor before you can publish packages." },
      { status: 403 },
    );
  }

  if (intent === "publish" || intent === "unpublish") {
    await updateVendorPackage(vendor.id, params.id, {
      status: intent === "publish" ? "published" : "draft",
    });
    return redirect(`/vendor/packages/${params.id}/edit`);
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

  const owned = await getVendorPackage(vendor.id, params.id);
  if (!owned) {
    throw new Response("Not found", { status: 404 });
  }

  const basePriceCents = Math.round(priceDollars * 100);
  await updateVendorPackage(vendor.id, params.id, {
    title,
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
  });
  await syncStandardPackageOption(params.id, basePriceCents, "USD");

  const galleryImageKeys = form.getAll("galleryImageKeys").map(String).filter(Boolean);
  await setPackageGallery(params.id, galleryImageKeys);

  return redirect(`/vendor/packages/${params.id}/edit`);
}

export default function EditPackage({ loaderData, actionData }: Route.ComponentProps) {
  const { package: pkg, coverImageUrl, galleryImages } = loaderData;
  const error = (actionData as { error?: string } | undefined)?.error;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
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
              <Textarea
                id="highlights"
                name="highlights"
                rows={3}
                defaultValue={pkg.highlights ?? ""}
              />
            </div>

            <div>
              <Label htmlFor="itinerary">Detailed itinerary (one day per line)</Label>
              <Textarea
                id="itinerary"
                name="itinerary"
                rows={4}
                defaultValue={pkg.itinerary ?? ""}
              />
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

            <Button type="submit" className="w-full">
              Save changes
            </Button>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
