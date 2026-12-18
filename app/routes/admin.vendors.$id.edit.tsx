import { Form, Link, redirect, data } from "react-router";
import type { Route } from "./+types/admin.vendors.$id.edit";
import { getVendorById, adminUpdateVendor, requireAdmin } from "~/lib/admin.server";
import { vendors } from "~/db/schema";
import { resolveAdminSlug } from "~/lib/slug.server";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";
import { Button } from "~/components/ui/button";

export function meta() {
  return [{ title: "Edit vendor — Tripshor Admin" }];
}

export async function loader({ request, params }: Route.LoaderArgs) {
  await requireAdmin(request);
  const vendor = await getVendorById(params.id);
  if (!vendor) throw new Response("Not found", { status: 404 });
  return { vendor };
}

export async function action({ request, params }: Route.ActionArgs) {
  await requireAdmin(request);
  const form = await request.formData();
  const businessName = String(form.get("businessName") ?? "").trim();
  const contactEmail = String(form.get("contactEmail") ?? "").trim();
  const contactPhone = String(form.get("contactPhone") ?? "").trim();
  const country = String(form.get("country") ?? "").trim();
  const description = String(form.get("description") ?? "").trim();

  if (!businessName || !contactEmail) {
    return data({ error: "Business name and contact email are required." }, { status: 400 });
  }

  const slugResult = await resolveAdminSlug(
    vendors,
    vendors.id,
    vendors.slug,
    params.id,
    String(form.get("slug") ?? ""),
  );
  if (slugResult.error) return data({ error: slugResult.error }, { status: 400 });

  await adminUpdateVendor(params.id, {
    businessName,
    slug: slugResult.slug,
    contactEmail,
    contactPhone: contactPhone || undefined,
    country: country || undefined,
    description: description || undefined,
  });

  return redirect("/admin/vendors");
}

export default function AdminVendorEdit({ loaderData, actionData }: Route.ComponentProps) {
  const { vendor } = loaderData;
  const error = (actionData as { error?: string } | undefined)?.error;

  return (
    <div className="mx-auto max-w-lg">
      <Link to="/admin/vendors" className="mb-4 inline-block text-sm text-gray-500 hover:underline">
        &larr; Back to vendors
      </Link>
      <Card>
        <CardHeader>
          <CardTitle>Edit vendor</CardTitle>
        </CardHeader>
        <CardContent>
          <Form method="post" className="space-y-4">
            {error ? <p className="text-sm text-red-600">{error}</p> : null}

            <div>
              <Label htmlFor="businessName">Business name</Label>
              <Input
                id="businessName"
                name="businessName"
                defaultValue={vendor.businessName}
                required
              />
            </div>

            <div>
              <Label htmlFor="slug">Slug</Label>
              <Input id="slug" name="slug" defaultValue={vendor.slug} required />
            </div>

            <div>
              <Label htmlFor="contactEmail">Contact email</Label>
              <Input
                id="contactEmail"
                name="contactEmail"
                type="email"
                defaultValue={vendor.contactEmail}
                required
              />
            </div>

            <div>
              <Label htmlFor="contactPhone">Contact phone</Label>
              <Input id="contactPhone" name="contactPhone" defaultValue={vendor.contactPhone ?? ""} />
            </div>

            <div>
              <Label htmlFor="country">Country</Label>
              <Input id="country" name="country" defaultValue={vendor.country ?? ""} />
            </div>

            <div>
              <Label htmlFor="description">About the business</Label>
              <Textarea id="description" name="description" rows={3} defaultValue={vendor.description ?? ""} />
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
