import type { Route } from "./+types/scooter-bikes";
import { searchScooterBikes, listTransportLocations } from "~/lib/transport.server";
import { r2PublicUrl } from "~/lib/images.server";
import { TransportSearchForm } from "~/components/transport-search-form";
import { TransportTabs } from "~/components/transport-tabs";
import { VehicleCard } from "~/components/vehicle-card";
import { ServiceGrid } from "~/components/service-grid";
import { FaqAccordion } from "~/components/faq-accordion";
import { BikeIcon, ShieldCheckIcon, TicketIcon, BadgePercentIcon, HeadsetIcon } from "~/components/icons";
import { buildMeta } from "~/lib/seo";

export function meta({ loaderData }: Route.MetaArgs) {
  const from = loaderData?.from;

  const title = from
    ? `Scooter & Bike Rentals in ${from} — Tripshor`
    : "Scooter & Bike Rentals in Nepal — Tripshor";
  const description = from
    ? `Rent a scooter or bike in ${from} to explore at your own pace.`
    : "Rent a scooter or bike to explore Kathmandu, Pokhara and beyond at your own pace.";

  const params = new URLSearchParams();
  if (from) params.set("from", from);
  const qs = params.toString();

  return buildMeta({ title, description, path: `/scooter-bikes${qs ? `?${qs}` : ""}` });
}

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const from = url.searchParams.get("from") ?? undefined;
  const to = url.searchParams.get("to") ?? undefined;
  const departureDate = url.searchParams.get("departureDate") ?? undefined;

  const [locations, search] = await Promise.all([
    listTransportLocations(),
    searchScooterBikes({ from, to, limit: 8 }),
  ]);

  const results = search.results.map((v) => ({ ...v, coverImageUrl: r2PublicUrl(v.coverImageKey) }));
  return { locations, results, matched: search.matched, from, to, departureDate };
}

const SERVICE_GRID_ITEMS = [
  {
    icon: BikeIcon,
    title: "Scooters & bikes",
    description: "Rent a two-wheeler and explore Nepal at your own pace.",
  },
  {
    icon: ShieldCheckIcon,
    title: "Vetted local operators",
    description: "Every rental listed comes from a verified Tripshor vendor.",
  },
  {
    icon: TicketIcon,
    title: "Simple booking request",
    description: "Send your rental dates and we confirm availability by email.",
  },
  {
    icon: BadgePercentIcon,
    title: "Transparent pricing",
    description: "Daily rates shown upfront — no hidden fees.",
  },
  {
    icon: HeadsetIcon,
    title: "Support when you need it",
    description: "Questions about your rental or booking? We're here to help.",
  },
];

const FAQ_ITEMS = [
  {
    question: "How do I rent a scooter or bike on Tripshor?",
    answer:
      "Open a listing and send a booking request with your rental dates. We confirm availability by email.",
  },
  {
    question: "Do I need a license to rent a scooter?",
    answer:
      "Yes — a valid driving license (international or Nepali) is required for motorized scooters. Pedal bikes don't require one.",
  },
  {
    question: "Is a helmet included?",
    answer:
      "Most operators include a helmet with scooter rentals — confirm with the vendor when you submit your request.",
  },
  {
    question: "Is payment collected when I submit a request?",
    answer:
      "No — submitting a request only reserves your request. Payment and final confirmation are arranged directly with our team.",
  },
];

export default function ScooterBikes({ loaderData }: Route.ComponentProps) {
  const { locations, results, matched, from, to, departureDate } = loaderData;

  return (
    <div>
      <section className="relative overflow-hidden border-b">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1558980664-10e7170b5df9?w=2000&q=80&auto=format&fit=crop"
            alt="Scooter rental in Nepal"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/60" />
        </div>

        <div className="relative px-4 py-16 text-center text-white sm:py-20">
          <h1 className="text-3xl font-bold tracking-tight drop-shadow sm:text-4xl">
            Scooter & Bike Rentals in Nepal
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-white/90 drop-shadow">
            Explore Kathmandu, Pokhara and beyond at your own pace.
          </p>

          <TransportTabs active="/scooter-bikes" />

          <div className="mx-auto mt-6 max-w-5xl">
            <TransportSearchForm
              action="/scooter-bikes"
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
            ? `${results.length} option${results.length === 1 ? "" : "s"} found`
            : `No exact match — showing popular rentals instead`}
        </p>

        {results.length === 0 ? (
          <p className="text-gray-500">No scooters or bikes available yet. Check back soon.</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {results.map((v) => (
              <VehicleCard key={v.id} v={v} />
            ))}
          </div>
        )}
      </div>

      <ServiceGrid items={SERVICE_GRID_ITEMS} />
      <FaqAccordion items={FAQ_ITEMS} />
    </div>
  );
}
