import { redirect, data } from "react-router";
import type { Route } from "./+types/admin.flights.new";
import { createFlightRoute } from "~/lib/flights.server";
import { requireAdmin } from "~/lib/admin.server";
import { FlightForm } from "~/components/admin/flight-form";

export function meta() {
  return [{ title: "Add New Flight Route — Tripshor Admin" }];
}

export async function action({ request }: Route.ActionArgs) {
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

  const id = await createFlightRoute({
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

  return redirect(`/admin/flights/${id}/edit`);
}

export default function AdminFlightNew({ actionData }: Route.ComponentProps) {
  const error = (actionData as { error?: string } | undefined)?.error;
  return (
    <div className="mx-auto max-w-2xl">
      <FlightForm error={error} submitLabel="Create flight route" />
    </div>
  );
}
