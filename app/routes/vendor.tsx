import { Form, redirect, data } from "react-router";
import type { Route } from "./+types/vendor";
import { requireUserOrRedirect } from "~/lib/session.server";
import {
  getVendorByUserId,
  createVendorApplication,
  slugify,
} from "~/lib/vendor.server";
import { getDb } from "~/db/client";
import { vendors } from "~/db/schema";
import { eq } from "drizzle-orm";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";
import { Button } from "~/components/ui/button";

export function meta() {
  return [{ title: "Become a vendor — Tripshor" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireUserOrRedirect(request);
  const vendor = await getVendorByUserId(user.id);
  if (vendor) {
    throw redirect("/vendor/dashboard");
  }
  return { user };
}

export async function action({ request }: Route.ActionArgs) {
  const user = await requireUserOrRedirect(request);
  const form = await request.formData();
  const businessName = String(form.get("businessName") ?? "").trim();
  const contactEmail = String(form.get("contactEmail") ?? "").trim();
  const contactPhone = String(form.get("contactPhone") ?? "").trim();
  const country = String(form.get("country") ?? "").trim();
  const description = String(form.get("description") ?? "").trim();

  if (!businessName || !contactEmail) {
    return data({ error: "Business name and contact email are required." }, { status: 400 });
  }

  let slug = slugify(businessName);
  const db = getDb();
  const existing = await db.query.vendors.findFirst({ where: eq(vendors.slug, slug) });
  if (existing) {
    slug = `${slug}-${crypto.randomUUID().slice(0, 6)}`;
  }

  await createVendorApplication({
    userId: user.id,
    businessName,
    slug,
    contactEmail,
    contactPhone: contactPhone || undefined,
    country: country || undefined,
    description: description || undefined,
  });

  return redirect("/vendor/dashboard");
}

export default function VendorApply({ loaderData, actionData }: Route.ComponentProps) {
  const { user } = loaderData;
  const error = (actionData as { error?: string } | undefined)?.error;

  return (
    <div className="mx-auto max-w-lg px-4 py-12">
      <Card>
        <CardHeader>
          <CardTitle>Become a Tripshor vendor</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-4 text-sm text-gray-500">
            List your tours and activities for travelers to discover and book.
            Applications are reviewed before your listings go live.
          </p>
          <Form method="post" className="space-y-4">
            {error ? <p className="text-sm text-red-600">{error}</p> : null}

            <div>
              <Label htmlFor="businessName">Business name</Label>
              <Input id="businessName" name="businessName" required />
            </div>

            <div>
              <Label htmlFor="contactEmail">Contact email</Label>
              <Input
                id="contactEmail"
                name="contactEmail"
                type="email"
                defaultValue={user.email}
                required
              />
            </div>

            <div>
              <Label htmlFor="contactPhone">Contact phone</Label>
              <Input id="contactPhone" name="contactPhone" />
            </div>

            <div>
              <Label htmlFor="country">Country</Label>
              <Input id="country" name="country" placeholder="NP" />
            </div>

            <div>
              <Label htmlFor="description">About your business</Label>
              <Textarea id="description" name="description" rows={3} />
            </div>

            <Button type="submit" className="w-full">
              Submit application
            </Button>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
