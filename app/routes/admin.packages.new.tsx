import { Form, redirect, data } from "react-router";
import type { Route } from "./+types/admin.packages.new";
import { listAllVendors, requireAdmin } from "~/lib/admin.server";
import { createVendorPackage, slugify } from "~/lib/vendor.server";
import { syncStandardPackageOption } from "~/lib/packages.server";
import { getDb } from "~/db/client";
import { packages } from "~/db/schema";
import { eq } from "drizzle-orm";
import { CategorySubcategoryFields } from "~/components/category-subcategory-fields";
import { ImageUploadField } from "~/components/image-upload-field";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";
import { Button } from "~/components/ui/button";

export function meta() {
  return [{ title: "Add New Package — Tripshor Admin" }];
}

export async function loader() {
  const vendors = await listAllVendors();
  return { vendors };
}

export async function action({ request }: Route.ActionArgs) {
  await requireAdmin(request);
  const form = await request.formData();

  const vendorId = String(form.get("vendorId") ?? "").trim();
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
    !vendorId ||
    !title ||
    !destination ||
    !category ||
    (!priceOnRequest && (Number.isNaN(priceDollars) || priceDollars <= 0))
  ) {
    return data(
      {
        error:
          "Vendor, title, destination, and category are required, and price must be a positive number unless 'Inquire for pricing' is checked.",
      },
      { status: 400 },
    );
  }

  let slug = slugify(title);
  const db = getDb();
  const existing = await db.query.packages.findFirst({ where: eq(packages.slug, slug) });
  if (existing) {
    slug = `${slug}-${crypto.randomUUID().slice(0, 6)}`;
  }

  const basePriceCents = Math.round(priceDollars * 100);
  const id = await createVendorPackage({
    vendorId,
    slug,
    title,
    summary: summary || undefined,
    description: description || undefined,
    destination,
    category,
    subcategory: subcategory || undefined,
    coverImageKey: coverImageKey || undefined,
    basePriceCents,
    duration,
    highlights: highlights || undefined,
    itinerary: itinerary || undefined,
    costIncludes: costIncludes || undefined,
    costExcludes: costExcludes || undefined,
  });
  await syncStandardPackageOption(id, basePriceCents, "USD");

  return redirect(`/admin/packages/${id}/edit`);
}

export default function AdminPackageNew({ loaderData, actionData }: Route.ComponentProps) {
  const { vendors } = loaderData;
  const error = (actionData as { error?: string } | undefined)?.error;

  return (
    <div className="mx-auto max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle>Add New Package</CardTitle>
        </CardHeader>
        <CardContent>
          <Form method="post" className="space-y-4">
            {error ? <p className="text-sm text-red-600">{error}</p> : null}

            <div>
              <Label htmlFor="vendorId">Vendor</Label>
              <select
                id="vendorId"
                name="vendorId"
                required
                defaultValue=""
                className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
              >
                <option value="" disabled>
                  Select a vendor
                </option>
                {vendors.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.businessName} ({v.status})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <Label htmlFor="title">Title</Label>
              <Input id="title" name="title" required />
            </div>

            <div>
              <Label htmlFor="summary">Short summary</Label>
              <Input id="summary" name="summary" />
            </div>

            <CategorySubcategoryFields />

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="price">Base price (USD)</Label>
                <Input id="price" name="price" type="number" min={0} step="0.01" />
                <label className="mt-2 flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <input
                    type="checkbox"
                    name="priceOnRequest"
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
                <Input id="duration" name="duration" placeholder="e.g. 1 Day, 5 Hours, 15 Days" />
              </div>
            </div>

            <ImageUploadField name="coverImageKey" label="Cover image" folder="packages" shape="rect" />

            <div>
              <Label htmlFor="description">Overview / description</Label>
              <Textarea id="description" name="description" rows={4} />
            </div>

            <div>
              <Label htmlFor="highlights">Highlights (one per line)</Label>
              <Textarea id="highlights" name="highlights" rows={3} />
            </div>

            <div>
              <Label htmlFor="itinerary">Detailed itinerary (one day per line)</Label>
              <Textarea
                id="itinerary"
                name="itinerary"
                rows={4}
                placeholder={"Day 1: Arrive in Kathmandu\nDay 2: Fly to Lukla, trek to Phakding"}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="costIncludes">Cost includes (one per line)</Label>
                <Textarea id="costIncludes" name="costIncludes" rows={4} />
              </div>
              <div>
                <Label htmlFor="costExcludes">Cost excludes (one per line)</Label>
                <Textarea id="costExcludes" name="costExcludes" rows={4} />
              </div>
            </div>

            <Button type="submit" className="w-full">
              Create package (draft)
            </Button>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
