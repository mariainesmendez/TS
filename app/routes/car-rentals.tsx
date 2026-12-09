import type { Route } from "./+types/car-rentals";
import { searchCarRentals, listTransportLocations, getPopularRoutes } from "~/lib/transport.server";
import { r2PublicUrl } from "~/lib/images.server";
import { TransportSearchForm } from "~/components/transport-search-form";
import { TransportTabs } from "~/components/transport-tabs";
import { VehicleCard } from "~/components/vehicle-card";
import { PopularRoutes } from "~/components/popular-routes";
import { ServiceGrid } from "~/components/service-grid";
import { FaqAccordion } from "~/components/faq-accordion";
import { CarIcon, ShieldCheckIcon, TicketIcon, BadgePercentIcon, HeadsetIcon } from "~/components/icons";
import { buildMeta } from "~/lib/seo";

export function meta({ loaderData }: Route.MetaArgs) {
  const from = loaderData?.from;
  const to = loaderData?.to;

  const title =
    from && to
      ? `Car Rental ${from} to ${to} — Tripshor`
      : from
        ? `Car Rentals from ${from} — Tripshor`
        : "Car Rentals in Nepal — Tripshor";
  const description =
    from && to
      ? `Private car, jeep & van hire with driver from ${from} to ${to}. Transparent pricing, no hidden fees.`
      : from
        ? `Private car, jeep & van hire with driver departing from ${from}.`
        : "Private car, jeep & van hire with driver for transfers and day trips across Nepal.";

  const params = new URLSearchParams();
  if (from) params.set("from", from);
  if (to) params.set("to", to);
  const qs = params.toString();

  return buildMeta({ title, description, path: `/car-rentals${qs ? `?${qs}` : ""}` });
}

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const from = url.searchParams.get("from") ?? undefined;
  const to = url.searchParams.get("to") ?? undefined;
  const arrivalDate = url.searchParams.get("arrivalDate") ?? undefined;
  const departureDate = url.searchParams.get("departureDate") ?? undefined;

  const [locations, search, popularRoutes] = await Promise.all([
    listTransportLocations(),
    searchCarRentals({ from, to, limit: 4 }),
    getPopularRoutes({ busOnly: false, limit: 8 }),
  ]);

  const results = search.results.map((v) => ({ ...v, coverImageUrl: r2PublicUrl(v.coverImageKey) }));
  return { locations, results, matched: search.matched, from, to, arrivalDate, departureDate, popularRoutes };
}

const SERVICE_GRID_ITEMS = [
  {
    icon: CarIcon,
    title: "Car, jeep & van hire",
    description: "Private vehicles with driver for transfers and day trips across Nepal.",
  },
  {
    icon: ShieldCheckIcon,
    title: "Vetted local operators",
    description: "Every vehicle listed comes from a verified Tripshor vendor.",
  },
  {
    icon: TicketIcon,
    title: "Simple booking request",
    description: "Send your travel details and we confirm availability by email.",
  },
  {
    icon: BadgePercentIcon,
    title: "Transparent pricing",
    description: "Per-vehicle or per-person rates shown upfront — no bidding.",
  },
  {
    icon: HeadsetIcon,
    title: "Support when you need it",
    description: "Questions about your route or booking? We're here to help.",
  },
];

const FAQ_ITEMS = [
  {
    question: "How do I book a car rental on Tripshor?",
    answer:
      "Pick your pickup and drop location, then open a listing to send a booking request with your travel date and number of travelers. We confirm availability by email.",
  },
  {
    question: "Does the price include a driver?",
    answer:
      "Yes — rentals listed here are private hire with a driver, not self-drive rentals.",
  },
  {
    question: "Can I book a one-way trip or a multi-day hire?",
    answer:
      "Both are available depending on the vehicle. Mention your plan in the booking request and we'll confirm what's possible.",
  },
  {
    question: "Is payment collected when I submit a request?",
    answer:
      "No — submitting a request only reserves your request. Payment and final confirmation are arranged directly with our team.",
  },
];

export default function CarRentals({ loaderData }: Route.ComponentProps) {
  const { locations, results, matched, from, to, departureDate, popularRoutes } = loaderData;

  return (
    <div>
      <section className="relative overflow-hidden border-b">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=2000&q=80&auto=format&fit=crop"
            alt="Private car for hire in Nepal"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/60" />
        </div>

        <div className="relative px-4 py-16 text-center text-white sm:py-20">
          <h1 className="text-3xl font-bold tracking-tight drop-shadow sm:text-4xl">
            Car Rentals in Nepal
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-white/90 drop-shadow">
            Private cars, jeeps & vans with driver — book your route in seconds.
          </p>

          <TransportTabs active="/car-rentals" />

          <div className="mx-auto mt-6 max-w-5xl">
            <TransportSearchForm
              action="/car-rentals"
              fromLocations={locations.from}
              toLocations={locations.to}
              from={from}
              to={to}
              departureDate={departureDate}
              dateMode="single"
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
            : `No exact match for ${from || "anywhere"} → ${to || "anywhere"} — showing popular routes instead`}
        </p>

        {results.length === 0 ? (
          <p className="text-gray-500">No vehicles available yet. Check back soon.</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {results.map((v) => (
              <VehicleCard key={v.id} v={v} />
            ))}
          </div>
        )}
      </div>

      <PopularRoutes routes={popularRoutes} basePath="/car-rentals" />
      <ServiceGrid items={SERVICE_GRID_ITEMS} />
      <FaqAccordion items={FAQ_ITEMS} />
    </div>
  );
}
