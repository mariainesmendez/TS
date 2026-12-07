import type { Route } from "./+types/airport-transfers";
import { searchAirportTransfers, listTransportLocations } from "~/lib/transport.server";
import { r2PublicUrl } from "~/lib/images.server";
import { TransportSearchForm } from "~/components/transport-search-form";
import { TransportTabs } from "~/components/transport-tabs";
import { VehicleCard } from "~/components/vehicle-card";

export function meta() {
  return [
    { title: "Airport Transfers in Nepal — Tripshor" },
    {
      name: "description",
      content: "Private airport pickup & drop-off transfers in Kathmandu, Pokhara and beyond.",
    },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const from = url.searchParams.get("from") ?? undefined;
  const to = url.searchParams.get("to") ?? undefined;
  const arrivalDate = url.searchParams.get("arrivalDate") ?? undefined;
  const departureDate = url.searchParams.get("departureDate") ?? undefined;

  const [locations, search] = await Promise.all([
    listTransportLocations(),
    searchAirportTransfers({ from, to, limit: 4 }),
  ]);

  const results = search.results.map((v) => ({ ...v, coverImageUrl: r2PublicUrl(v.coverImageKey) }));
  return { locations, results, matched: search.matched, from, to, arrivalDate, departureDate };
}

export default function AirportTransfers({ loaderData }: Route.ComponentProps) {
  const { locations, results, matched, from, to, arrivalDate, departureDate } = loaderData;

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
            <TransportSearchForm
              action="/airport-transfers"
              fromLocations={locations.from}
              toLocations={locations.to}
              from={from}
              to={to}
              arrivalDate={arrivalDate}
              departureDate={departureDate}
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
