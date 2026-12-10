import { redirect, data } from "react-router";
import { eq } from "drizzle-orm";
import type { Route } from "./+types/admin.vehicles.new";
import { vehicleCategoriesApi, createVehicle } from "~/lib/transport.server";
import { requireAdmin } from "~/lib/admin.server";
import { VehicleForm } from "~/components/admin/vehicle-form";
import { slugify } from "~/lib/vendor.server";
import { getDb } from "~/db/client";
import { vehicles } from "~/db/schema";

export function meta() {
  return [{ title: "Add New Vehicle — Tripshor Admin" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  const categories = await vehicleCategoriesApi.list();
  return { categories };
}

export async function action({ request }: Route.ActionArgs) {
  await requireAdmin(request);
  const form = await request.formData();
  const title = String(form.get("title") ?? "").trim();
  const vehicleTypeLabel = String(form.get("vehicleTypeLabel") ?? "").trim();
  const priceDollars = Number(form.get("price") ?? 0);

  if (!title || !vehicleTypeLabel || Number.isNaN(priceDollars) || priceDollars < 0) {
    return data({ error: "Title, vehicle type, and price are required." }, { status: 400 });
  }

  let slug = slugify(title);
  const db = getDb();
  const existing = await db.query.vehicles.findFirst({ where: eq(vehicles.slug, slug) });
  if (existing) {
    slug = `${slug}-${crypto.randomUUID().slice(0, 6)}`;
  }

  const id = await createVehicle({
    title,
    slug,
    vehicleTypeLabel,
    tripType: String(form.get("tripType") ?? "transfer") as "transfer" | "day_tour" | "tour_package",
    categoryId: String(form.get("categoryId") ?? "") || undefined,
    fromLocation: String(form.get("fromLocation") ?? "").trim() || undefined,
    toLocation: String(form.get("toLocation") ?? "").trim() || undefined,
    distanceLabel: String(form.get("distanceLabel") ?? "").trim() || undefined,
    coverImageKey: String(form.get("coverImageKey") ?? "").trim() || undefined,
    description: String(form.get("description") ?? "").trim() || undefined,
    priceCents: Math.round(priceDollars * 100),
    priceUnit: String(form.get("priceUnit") ?? "vehicle") as "vehicle" | "person",
    isFromPrice: form.get("isFromPrice") === "1",
    status: String(form.get("status") ?? "published") as "draft" | "published",
  });

  return redirect(`/admin/vehicles/${id}/edit`);
}

export default function AdminVehicleNew({ loaderData, actionData }: Route.ComponentProps) {
  const error = (actionData as { error?: string } | undefined)?.error;
  return (
    <div className="mx-auto max-w-2xl">
      <VehicleForm categories={loaderData.categories} error={error} submitLabel="Create vehicle" />
    </div>
  );
}
