import type { Route } from "./+types/airport-transfers";
import { searchAirportTransfers, listTransportLocations } from "~/lib/transport.server";
import { r2PublicUrl } from "~/lib/images.server";
import { AirportTransferSearchForm } from "~/components/airport-transfer-search-form";
import { TransportTabs } from "~/components/transport-tabs";
import { VehicleCard } from "~/components/vehicle-card";
import { buildMeta } from "~/lib/seo";

export function meta({ loaderData }: Route.MetaArgs) {
  const from = loaderData?.from;
  const to = loaderData?.to;

  const title =
    from && to
      ? `Airport Transfer ${from} to ${to} — Tripshor`
      : from
        ? `Airport Transfers from ${from} — Tripshor`
        : "Airport Transfers in Nepal — Tripshor";
  const description =
    from && to
      ? `Private airport pickup & drop-off transfer from ${from} to ${to}. Fixed prices, no surge fees.`
      : from
        ? `Private airport pickup & drop-off transfers from ${from}.`
        : "Private airport pickup & drop-off transfers in Kathmandu, Pokhara and beyond.";

  const params = new URLSearchParams();
  if (from) params.set("from", from);
  if (to) params.set("to", to);
  const qs = params.toString();

  return buildMeta({ title, description, path: `/airport-transfers${qs ? `?${qs}` : ""}` });
}

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const from = url.searchParams.get("from") ?? undefined;
  const to = url.searchParams.get("to") ?? undefined;
  const direction = url.searchParams.get("direction") === "dropoff" ? "dropoff" : "pickup";
  const flightTime = url.searchParams.get("flightTime") ?? undefined;

  const [locations, search] = await Promise.all([
    listTransportLocations(),
    searchAirportTransfers({ from, to, limit: 4 }),
  ]);

  const destinationLocations = locations.to.filter((loc) => !loc.includes("Airport"));
  const results = search.results.map((v) => ({ ...v, coverImageUrl: r2PublicUrl(v.coverImageKey) }));
  return {
    destinationLocations,
    results,
    matched: search.matched,
    from,
    to,
    direction,
    flightTime,
  };
}

export default function AirportTransfers({ loaderData }: Route.ComponentProps) {
  const { destinationLocations, results, matched, from, to, direction, flightTime } = loaderData;

  return (
    <div>
      <section className="relative overflow-hidden border-b">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=2000&q=80&auto=format&fit=crop"
            alt="Airport pickup car in Nepal"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/60" />
        </div>

        <div className="relative px-4 py-16 text-center text-white sm:py-20">
          <h1 className="text-3xl font-bold tracking-tight drop-shadow sm:text-4xl">
            Airport Transfers in Nepal
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-white/90 drop-shadow">
            Private pickup & drop-off between the airport and your hotel.
          </p>

          <TransportTabs active="/airport-transfers" />

          <div className="mx-auto mt-6 max-w-5xl">
            <AirportTransferSearchForm
              action="/airport-transfers"
              destinationLocations={destinationLocations}
              from={from}
              to={to}
              direction={direction as "pickup" | "dropoff"}
              flightTime={flightTime}
            />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-8">
        <p className="mb-4 text-sm text-gray-500">
          {matched
            ? `${results.length} option${results.length === 1 ? "" : "s"} found${
                from || to ? ` for ${from || "anywhere"} → ${to || "anywhere"}` : ""
              }`
            : `No exact match for ${from || "anywhere"} → ${to || "anywhere"} — showing popular transfers instead`}
        </p>

        {results.length === 0 ? (
          <p className="text-gray-500">No airport transfers available yet. Check back soon.</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {results.map((v) => (
              <VehicleCard key={v.id} v={v} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
