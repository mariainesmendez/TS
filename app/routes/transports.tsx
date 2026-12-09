import type { Route } from "./+types/transports";
import { searchBuses, listTransportLocations, getPopularRoutes } from "~/lib/transport.server";
import { r2PublicUrl } from "~/lib/images.server";
import { TransportSearchForm } from "~/components/transport-search-form";
import { TransportTabs } from "~/components/transport-tabs";
import { VehicleCard } from "~/components/vehicle-card";
import { PopularRoutes } from "~/components/popular-routes";
import { ServiceGrid } from "~/components/service-grid";
import { FaqAccordion } from "~/components/faq-accordion";
import { BusIcon, MapPinIcon, TicketIcon, FileTextIcon, HeadsetIcon } from "~/components/icons";
import { buildMeta } from "~/lib/seo";

export function meta({ loaderData }: Route.MetaArgs) {
  const from = loaderData?.from;
  const to = loaderData?.to;

  const title =
    from && to
      ? `${from} to ${to} Bus Tickets — Tripshor`
      : from
        ? `Bus Tickets from ${from} — Tripshor`
        : "Bus Tickets in Nepal — Tripshor";
  const description =
    from && to
      ? `Book bus and sofa bus tickets from ${from} to ${to}. Compare schedules, seat types, and prices.`
      : from
        ? `Book bus tickets departing from ${from} to destinations across Nepal.`
        : "Book bus and sofa bus tickets between major cities and destinations across Nepal.";

  const params = new URLSearchParams();
  if (from) params.set("from", from);
  if (to) params.set("to", to);
  const qs = params.toString();

  return buildMeta({ title, description, path: `/transports${qs ? `?${qs}` : ""}` });
}

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const from = url.searchParams.get("from") ?? undefined;
  const to = url.searchParams.get("to") ?? undefined;
  const arrivalDate = url.searchParams.get("arrivalDate") ?? undefined;
  const departureDate = url.searchParams.get("departureDate") ?? undefined;

  const [locations, search, popularRoutes] = await Promise.all([
    listTransportLocations(),
    searchBuses({ from, to, limit: 1 }),
    getPopularRoutes({ busOnly: true, limit: 8 }),
  ]);

  const results = search.results.map((v) => ({ ...v, coverImageUrl: r2PublicUrl(v.coverImageKey) }));
  return { locations, results, matched: search.matched, from, to, arrivalDate, departureDate, popularRoutes };
}

const SERVICE_GRID_ITEMS = [
  {
    icon: BusIcon,
    title: "Intercity & tourist buses",
    description: "Find and book the right bus between Kathmandu, Pokhara, Chitwan & beyond.",
  },
  {
    icon: MapPinIcon,
    title: "Real pickup points",
    description: "See the actual route before you book — no surprise stops.",
  },
  {
    icon: TicketIcon,
    title: "Simple booking request",
    description: "Send your travel details and we confirm availability by email.",
  },
  {
    icon: FileTextIcon,
    title: "Clear pricing",
    description: "The price you see is the price you pay — no hidden fees.",
  },
  {
    icon: HeadsetIcon,
    title: "Support when you need it",
    description: "Questions about your route or booking? We're here to help.",
  },
];

const FAQ_ITEMS = [
  {
    question: "How do I book a bus ticket on Tripshor?",
    answer:
      "Pick your pickup and drop location, then open a route to send a booking request with your travel date and number of travelers. We confirm availability by email.",
  },
  {
    question: "Can I cancel or change my travel date?",
    answer:
      "Reply to your confirmation email and we'll help you reschedule or cancel, subject to the operator's policy for that route.",
  },
  {
    question: "Is payment collected when I submit a request?",
    answer:
      "No — submitting a request only reserves your request. Payment and final confirmation are arranged directly with our team.",
  },
  {
    question: "Which cities do Tripshor buses cover?",
    answer:
      "Routes currently include Kathmandu, Pokhara, Chitwan and dozens of other destinations across Nepal — use the dropdowns above to see what's available.",
  },
];

export default function Transports({ loaderData }: Route.ComponentProps) {
  const { locations, results, matched, from, to, departureDate, popularRoutes } = loaderData;

  return (
    <div>
      <section className="relative overflow-hidden border-b">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=2000&q=80&auto=format&fit=crop"
            alt="Tourist bus on a Nepal highway"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/60" />
        </div>

        <div className="relative px-4 py-16 text-center text-white sm:py-20">
          <h1 className="text-3xl font-bold tracking-tight drop-shadow sm:text-4xl">
            Bus Tickets in Nepal
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-white/90 drop-shadow">
            Tourist buses between Kathmandu, Pokhara, Chitwan & beyond.
          </p>

          <TransportTabs active="/transports" />

          <div className="mx-auto mt-6 max-w-5xl">
            <TransportSearchForm
              action="/transports"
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
            : `No exact match for ${from || "anywhere"} → ${to || "anywhere"} — showing a popular route instead`}
        </p>

        {results.length === 0 ? (
          <p className="text-gray-500">No bus routes available yet. Check back soon.</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {results.map((v) => (
              <VehicleCard key={v.id} v={v} />
            ))}
          </div>
        )}
      </div>

      <PopularRoutes routes={popularRoutes} basePath="/transports" />
      <ServiceGrid items={SERVICE_GRID_ITEMS} />
      <FaqAccordion items={FAQ_ITEMS} />
    </div>
  );
}
