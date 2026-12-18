import { Link, redirect, data } from "react-router";
import type { Route } from "./+types/admin.hotels.$id.edit";
import { getHotelById, updateHotel } from "~/lib/hotels.server";
import { requireAdmin } from "~/lib/admin.server";
import { r2PublicUrl } from "~/lib/images.server";
import { hotels } from "~/db/schema";
import { resolveAdminSlug } from "~/lib/slug.server";
import { HotelForm } from "~/components/admin/hotel-form";

export function meta({ loaderData }: Route.MetaArgs) {
  return [{ title: loaderData ? `Edit ${loaderData.hotel.name} — Tripshor Admin` : "Tripshor" }];
}

export async function loader({ request, params }: Route.LoaderArgs) {
  await requireAdmin(request);
  const hotel = await getHotelById(params.id);
  if (!hotel) throw new Response("Not found", { status: 404 });
  return { hotel, coverImageUrl: r2PublicUrl(hotel.coverImageKey) };
}

export async function action({ request, params }: Route.ActionArgs) {
  await requireAdmin(request);
  const form = await request.formData();
  const name = String(form.get("name") ?? "").trim();
  const destination = String(form.get("destination") ?? "").trim();
  const priceDollars = Number(form.get("pricePerNight") ?? 0);

  if (!name || !destination || Number.isNaN(priceDollars) || priceDollars < 0) {
    return data({ error: "Name, destination, and price are required." }, { status: 400 });
  }

  const slugResult = await resolveAdminSlug(
    hotels,
    hotels.id,
    hotels.slug,
    params.id,
    String(form.get("slug") ?? ""),
  );
  if (slugResult.error) return data({ error: slugResult.error }, { status: 400 });

  await updateHotel(params.id, {
    name,
    slug: slugResult.slug,
    destination,
    starRating: Number(form.get("starRating") ?? "") || undefined,
    description: String(form.get("description") ?? "").trim() || undefined,
    address: String(form.get("address") ?? "").trim() || undefined,
    amenities: String(form.get("amenities") ?? "").trim() || undefined,
    coverImageKey: String(form.get("coverImageKey") ?? "").trim() || undefined,
    pricePerNightCents: Math.round(priceDollars * 100),
    status: String(form.get("status") ?? "draft") as "draft" | "published",
  });

  return redirect(`/admin/hotels/${params.id}/edit`);
}

export default function AdminHotelEdit({ loaderData, actionData }: Route.ComponentProps) {
  const { hotel, coverImageUrl } = loaderData;
  const error = (actionData as { error?: string } | undefined)?.error;

  return (
    <div className="mx-auto max-w-2xl">
      <Link to="/admin/hotels" className="mb-4 inline-block text-sm text-gray-500 hover:underline">
        &larr; Back to hotels
      </Link>
      <HotelForm hotel={hotel} coverImageUrl={coverImageUrl} error={error} submitLabel="Save changes" />
    </div>
  );
}
