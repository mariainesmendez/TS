import { redirect, data } from "react-router";
import type { Route } from "./+types/admin.hotels.new";
import { createHotel } from "~/lib/hotels.server";
import { requireAdmin } from "~/lib/admin.server";
import { slugify } from "~/lib/vendor.server";
import { getDb } from "~/db/client";
import { hotels } from "~/db/schema";
import { eq } from "drizzle-orm";
import { HotelForm } from "~/components/admin/hotel-form";

export function meta() {
  return [{ title: "Add New Hotel — Tripshor Admin" }];
}

export async function action({ request }: Route.ActionArgs) {
  await requireAdmin(request);
  const form = await request.formData();
  const name = String(form.get("name") ?? "").trim();
  const destination = String(form.get("destination") ?? "").trim();
  const priceDollars = Number(form.get("pricePerNight") ?? 0);

  if (!name || !destination || Number.isNaN(priceDollars) || priceDollars < 0) {
    return data({ error: "Name, destination, and price are required." }, { status: 400 });
  }

  let slug = slugify(name);
  const db = getDb();
  const existing = await db.query.hotels.findFirst({ where: eq(hotels.slug, slug) });
  if (existing) {
    slug = `${slug}-${crypto.randomUUID().slice(0, 6)}`;
  }

  const id = await createHotel({
    name,
    slug,
    destination,
    starRating: Number(form.get("starRating") ?? "") || undefined,
    description: String(form.get("description") ?? "").trim() || undefined,
    address: String(form.get("address") ?? "").trim() || undefined,
    amenities: String(form.get("amenities") ?? "").trim() || undefined,
    coverImageKey: String(form.get("coverImageKey") ?? "").trim() || undefined,
    pricePerNightCents: Math.round(priceDollars * 100),
    status: String(form.get("status") ?? "draft") as "draft" | "published",
  });

  return redirect(`/admin/hotels/${id}/edit`);
}

export default function AdminHotelNew({ actionData }: Route.ComponentProps) {
  const error = (actionData as { error?: string } | undefined)?.error;
  return (
    <div className="mx-auto max-w-2xl">
      <HotelForm error={error} submitLabel="Create hotel" />
    </div>
  );
}
