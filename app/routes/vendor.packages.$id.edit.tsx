import { Form, redirect, data } from "react-router";
import type { Route } from "./+types/vendor.packages.$id.edit";
import {
  requireVendor,
  getVendorPackage,
  updateVendorPackage,
} from "~/lib/vendor.server";
import { DESTINATIONS, CATEGORIES } from "~/lib/constants";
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
  return result;
}

export async function action({ request, params }: Route.ActionArgs) {
  const { vendor } = await requireVendor(request);
  const form = await request.formData();
  const intent = String(form.get("intent") ?? "save");

  if (intent === "publish" || intent === "unpublish") {
    await updateVendorPackage(vendor.id, params.id, {
      status: intent === "publish" ? "published" : "draft",
    });
    return redirect(`/vendor/packages/${params.id}/edit`);
  }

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

  await updateVendorPackage(vendor.id, params.id, {
    title,
    destination,
    category,
    summary,
    description,
    coverImageKey,
    basePriceCents: Math.round(priceDollars * 100),
    durationMinutes,
  });

  return redirect(`/vendor/packages/${params.id}/edit`);
}

export default function EditPackage({ loaderData, actionData }: Route.ComponentProps) {
  const { package: pkg } = loaderData;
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

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="destination">Destination</Label>
                <select
                  id="destination"
                  name="destination"
                  defaultValue={pkg.destination}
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
                  defaultValue={pkg.category}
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
                  required
                />
              </div>
              <div>
                <Label htmlFor="durationMinutes">Duration (minutes)</Label>
                <Input
                  id="durationMinutes"
                  name="durationMinutes"
                  type="number"
                  min={0}
                  defaultValue={pkg.durationMinutes ?? ""}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="coverImageKey">Cover image URL</Label>
              <Input
                id="coverImageKey"
                name="coverImageKey"
                defaultValue={pkg.coverImageKey ?? ""}
                placeholder="https://..."
              />
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                name="description"
                rows={5}
                defaultValue={pkg.description ?? ""}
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
