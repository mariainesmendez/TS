import { Link, redirect, data } from "react-router";
import type { Route } from "./+types/admin.flights.$id.edit";
import { getFlightRouteById, updateFlightRoute } from "~/lib/flights.server";
import { requireAdmin } from "~/lib/admin.server";
import { r2PublicUrl } from "~/lib/images.server";
import { FlightForm } from "~/components/admin/flight-form";

export function meta({ loaderData }: Route.MetaArgs) {
  return [
    {
      title: loaderData
        ? `Edit ${loaderData.route.fromCity} → ${loaderData.route.toCity} — Tripshor Admin`
        : "Tripshor",
    },
  ];
}

export async function loader({ request, params }: Route.LoaderArgs) {
  await requireAdmin(request);
  const route = await getFlightRouteById(params.id);
  if (!route) throw new Response("Not found", { status: 404 });
  return { route, coverImageUrl: r2PublicUrl(route.coverImageKey) };
}

export async function action({ request, params }: Route.ActionArgs) {
  await requireAdmin(request);
  const form = await request.formData();
  const type = String(form.get("type") ?? "domestic") as "domestic" | "international";
  const airline = String(form.get("airline") ?? "").trim();
  const fromCity = String(form.get("fromCity") ?? "").trim();
  const toCity = String(form.get("toCity") ?? "").trim();
  const priceDollars = Number(form.get("price") ?? 0);

  if (!airline || !fromCity || !toCity || Number.isNaN(priceDollars) || priceDollars < 0) {
    return data({ error: "Airline, from/to cities, and price are required." }, { status: 400 });
  }

  await updateFlightRoute(params.id, {
    type,
    airline,
    fromCity,
    fromCode: String(form.get("fromCode") ?? "").trim() || undefined,
    toCity,
    toCode: String(form.get("toCode") ?? "").trim() || undefined,
    toCountry: String(form.get("toCountry") ?? "").trim() || undefined,
    durationLabel: String(form.get("durationLabel") ?? "").trim() || undefined,
    coverImageKey: String(form.get("coverImageKey") ?? "").trim() || undefined,
    priceCents: Math.round(priceDollars * 100),
    currency: String(form.get("currency") ?? "USD").trim() || "USD",
    status: String(form.get("status") ?? "published") as "draft" | "published",
  });

  return redirect(`/admin/flights/${params.id}/edit`);
}

export default function AdminFlightEdit({ loaderData, actionData }: Route.ComponentProps) {
  const { route, coverImageUrl } = loaderData;
  const error = (actionData as { error?: string } | undefined)?.error;

  return (
    <div className="mx-auto max-w-2xl">
      <Link to="/admin/flights" className="mb-4 inline-block text-sm text-gray-500 hover:underline">
        &larr; Back to flights
      </Link>
      <FlightForm route={route} coverImageUrl={coverImageUrl} error={error} submitLabel="Save changes" />
    </div>
  );
}
