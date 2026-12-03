import { Form, redirect, data } from "react-router";
import type { Route } from "./+types/vendor.packages.new";
import { requireVendor, createVendorPackage, slugify } from "~/lib/vendor.server";
import { getDb } from "~/db/client";
import { packages } from "~/db/schema";
import { eq } from "drizzle-orm";
import { DESTINATIONS, CATEGORIES } from "~/lib/constants";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";
import { Button } from "~/components/ui/button";

export function meta() {
  return [{ title: "Add package — Tripshor" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireVendor(request);
  return null;
}

export async function action({ request }: Route.ActionArgs) {
  const { vendor } = await requireVendor(request);
  const form = await request.formData();

  const title = String(form.get("title") ?? "").trim();
  const destination = String(form.get("destination") ?? "").trim();
  const category = String(form.get("category") ?? "").trim();
  const summary = String(form.get("summary") ?? "").trim();
  const description = String(form.get("description") ?? "").trim();
  const coverImageKey = String(form.get("coverImageKey") ?? "").trim();
  const priceDollars = Number(form.get("price") ?? 0);
  const durationMinutes = Number(form.get("durationMinutes") ?? 0) || undefined;

  if (!title || !destination || !category || !priceDollars) {
    return data(
      { error: "Title, destination, category, and price are required." },
      { status: 400 },
    );
  }

  let slug = slugify(title);
  const db = getDb();
  const existing = await db.query.packages.findFirst({ where: eq(packages.slug, slug) });
  if (existing) {
    slug = `${slug}-${crypto.randomUUID().slice(0, 6)}`;
  }

  const id = await createVendorPackage({
    vendorId: vendor.id,
    slug,
    title,
    summary: summary || undefined,
    description: description || undefined,
    destination,
    category,
    coverImageKey: coverImageKey || undefined,
    basePriceCents: Math.round(priceDollars * 100),
    durationMinutes,
  });

  return redirect(`/vendor/packages/${id}/edit`);
}

export default function NewPackage({ actionData }: Route.ComponentProps) {
  const error = (actionData as { error?: string } | undefined)?.error;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle>Add a new package</CardTitle>
        </CardHeader>
        <CardContent>
          <Form method="post" className="space-y-4">
            {error ? <p className="text-sm text-red-600">{error}</p> : null}

            <div>
              <Label htmlFor="title">Title</Label>
              <Input id="title" name="title" required />
            </div>

            <div>
              <Label htmlFor="summary">Short summary</Label>
              <Input id="summary" name="summary" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="destination">Destination</Label>
                <select
                  id="destination"
                  name="destination"
                  required
                  className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
                >
                  {DESTINATIONS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="category">Category</Label>
                <select
                  id="category"
                  name="category"
                  required
                  className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <p className="text-xs text-gray-500">
              Vehicles: e.g. jeep, van, car, or flight booking. Guide &amp;
              Porter Hiring: e.g. trekking guide, porter, or a guide + porter
              package.
            </p>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="price">Base price (USD)</Label>
                <Input id="price" name="price" type="number" min={0} step="0.01" required />
              </div>
              <div>
                <Label htmlFor="durationMinutes">Duration (minutes)</Label>
                <Input id="durationMinutes" name="durationMinutes" type="number" min={0} />
              </div>
            </div>

            <div>
              <Label htmlFor="coverImageKey">Cover image URL</Label>
              <Input
                id="coverImageKey"
                name="coverImageKey"
                placeholder="https://..."
              />
              <p className="mt-1 text-xs text-gray-400">
                Direct image upload isn't available yet — paste an image URL for now.
              </p>
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" name="description" rows={5} />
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
