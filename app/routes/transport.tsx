import { Link } from "react-router";
import type { Route } from "./+types/transport";
import { listPackages } from "~/lib/packages.server";
import { TRANSPORT_TABS } from "~/lib/constants";
import { PackageCard } from "~/components/package-card";
import { cn } from "~/lib/utils";
import {
  HelicopterIcon,
  BusIcon,
  CarIcon,
  MapPinIcon,
} from "~/components/icons";

export function meta() {
  return [
    { title: "Transport in Nepal — Tripshor" },
    {
      name: "description",
      content: "Book heli tours, buses, car rentals, and airport transfers across Nepal.",
    },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const tabParam = url.searchParams.get("tab") ?? TRANSPORT_TABS[0].value;
  const tab = TRANSPORT_TABS.find((t) => t.value === tabParam) ?? TRANSPORT_TABS[0];

  const results = await listPackages({
    category: tab.category,
    subcategory: tab.subcategory,
  });

  return { results, tab: tab.value };
}

const TAB_ICONS: Record<string, typeof HelicopterIcon> = {
  heli_tour: HelicopterIcon,
  buses: BusIcon,
  car_rental: CarIcon,
  airport_transfers: MapPinIcon,
};

export default function Transport({ loaderData }: Route.ComponentProps) {
  const { results, tab } = loaderData;

  return (
    <div>
      <section className="relative overflow-hidden border-b">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=2000&q=80&auto=format&fit=crop"
            alt="Road winding through the Nepal hills"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/60" />
        </div>

        <div className="relative px-4 py-16 text-center text-white sm:py-20">
          <h1 className="text-3xl font-bold tracking-tight drop-shadow sm:text-4xl">
            Transport in Nepal
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-white/90 drop-shadow">
            Heli tours, buses, car rentals & airport transfers — book your way around Nepal.
          </p>

          <div className="mx-auto mt-6 flex max-w-2xl flex-wrap justify-center gap-2 rounded-xl bg-white p-2 shadow-lg">
            {TRANSPORT_TABS.map((t) => {
              const Icon = TAB_ICONS[t.value];
              const active = t.value === tab;
              return (
                <Link
                  key={t.value}
                  to={`/transport?tab=${t.value}`}
                  className={cn(
                    "flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-orange-600 text-white"
                      : "text-gray-700 hover:bg-gray-100",
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {t.label}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-8">
        <p className="mb-4 text-sm text-gray-500">
          {results.length} option{results.length === 1 ? "" : "s"} found
        </p>
        {results.length === 0 ? (
          <p className="text-gray-500">
            No {TRANSPORT_TABS.find((t) => t.value === tab)?.label.toLowerCase()}{" "}
            packages are published yet.
          </p>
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
