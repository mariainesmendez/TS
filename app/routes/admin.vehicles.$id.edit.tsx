import { data } from "react-router";
import type { Route } from "./+types/admin.vehicles.$id.edit";
import { vehicleCategoriesApi, getVehicleById, updateVehicle } from "~/lib/transport.server";
import { requireAdmin } from "~/lib/admin.server";
import { r2PublicUrl } from "~/lib/images.server";
import { vehicles } from "~/db/schema";
import { resolveAdminSlug } from "~/lib/slug.server";
import { VehicleForm } from "~/components/admin/vehicle-form";

export function meta() {
  return [{ title: "Edit Vehicle — Tripshor Admin" }];
}

export async function loader({ request, params }: Route.LoaderArgs) {
  await requireAdmin(request);
  const [vehicle, categories] = await Promise.all([
    getVehicleById(params.id),
    vehicleCategoriesApi.list(),
  ]);
  if (!vehicle) throw new Response("Not found", { status: 404 });
  return { vehicle, categories, coverImageUrl: r2PublicUrl(vehicle.coverImageKey) };
}

export async function action({ request, params }: Route.ActionArgs) {
  await requireAdmin(request);
  const form = await request.formData();
  const title = String(form.get("title") ?? "").trim();
  const vehicleTypeLabel = String(form.get("vehicleTypeLabel") ?? "").trim();
  const priceDollars = Number(form.get("price") ?? 0);

  if (!title || !vehicleTypeLabel || Number.isNaN(priceDollars) || priceDollars < 0) {
    return data({ error: "Title, vehicle type, and price are required." }, { status: 400 });
  }

  const slugResult = await resolveAdminSlug(
    vehicles,
    vehicles.id,
    vehicles.slug,
    params.id,
    String(form.get("slug") ?? ""),
  );
  if (slugResult.error) return data({ error: slugResult.error }, { status: 400 });

  await updateVehicle(params.id, {
    title,
    slug: slugResult.slug,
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

  return null;
}

export default function AdminVehicleEdit({ loaderData, actionData }: Route.ComponentProps) {
  const error = (actionData as { error?: string } | undefined)?.error;
  return (
    <div className="mx-auto max-w-2xl">
      <VehicleForm
        categories={loaderData.categories}
        vehicle={loaderData.vehicle}
        coverImageUrl={loaderData.coverImageUrl}
        error={error}
        submitLabel="Save changes"
      />
    </div>
  );
}
