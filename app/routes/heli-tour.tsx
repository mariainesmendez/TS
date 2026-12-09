import type { Route } from "./+types/heli-tour";
import { searchHeliTours } from "~/lib/transport.server";
import { HELI_TOUR_LOCATIONS } from "~/lib/constants";
import { TransportSearchForm } from "~/components/transport-search-form";
import { TransportTabs } from "~/components/transport-tabs";
import { PackageCard } from "~/components/package-card";
import { buildMeta } from "~/lib/seo";

export function meta({ loaderData }: Route.MetaArgs) {
  const from = loaderData?.from;

  const title = from
    ? `Heli Tours from ${from} — Tripshor`
    : "Heli Tours in Nepal — Tripshor";
  const description = from
    ? `Helicopter tours and mountain flights departing from ${from} over the Everest, Annapurna & Langtang regions.`
    : "Helicopter tours and mountain flights over the Everest, Annapurna & Langtang regions.";

  const params = new URLSearchParams();
  if (from) params.set("from", from);
  const qs = params.toString();

  return buildMeta({ title, description, path: `/heli-tour${qs ? `?${qs}` : ""}` });
}

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const from = url.searchParams.get("from") ?? undefined;
  const to = url.searchParams.get("to") ?? undefined;
  const arrivalDate = url.searchParams.get("arrivalDate") ?? undefined;
  const departureDate = url.searchParams.get("departureDate") ?? undefined;

  const search = await searchHeliTours({ from, to, limit: 1 });
  return { results: search.results, matched: search.matched, from, to, arrivalDate, departureDate };
}

export default function HeliTour({ loaderData }: Route.ComponentProps) {
  const { results, matched, from, to, arrivalDate, departureDate } = loaderData;

  return (
    <div>
      <section className="relative overflow-hidden border-b">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1495554698253-681539e9ea84?w=2000&q=80&auto=format&fit=crop"
            alt="Helicopter over the Himalaya"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/60" />
        </div>

        <div className="relative px-4 py-16 text-center text-white sm:py-20">
          <h1 className="text-3xl font-bold tracking-tight drop-shadow sm:text-4xl">
            Heli Tours in Nepal
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-white/90 drop-shadow">
            Helicopter sightseeing and mountain flights over the Himalaya.
          </p>

          <TransportTabs active="/heli-tour" />

          <div className="mx-auto mt-6 max-w-5xl">
            <TransportSearchForm
              action="/heli-tour"
              fromLocations={[...HELI_TOUR_LOCATIONS]}
              toLocations={[...HELI_TOUR_LOCATIONS]}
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
            : `No exact match for ${from || "anywhere"} → ${to || "anywhere"} — showing a popular tour instead`}
        </p>

        {results.length === 0 ? (
          <p className="text-gray-500">No heli tours available yet. Check back soon.</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {results.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
