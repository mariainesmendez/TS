import { Link } from "react-router";
import type { Route } from "./+types/transport";
import { listPackages } from "~/lib/packages.server";
import { vehicleCategoriesApi, listPublishedVehicles } from "~/lib/transport.server";
import { r2PublicUrl } from "~/lib/images.server";
import { TRANSPORT_TABS } from "~/lib/constants";
import { PackageCard } from "~/components/package-card";
import { Card, CardContent } from "~/components/ui/card";
import { ImagePlaceholder } from "~/components/image-placeholder";
import { cn } from "~/lib/utils";
import { HelicopterIcon, BusIcon, CarIcon, MapPinIcon } from "~/components/icons";

export function meta() {
  return [
    { title: "Transport in Nepal — Tripshor" },
    {
      name: "description",
      content: "Book heli tours, private transfers, day tours, and multi-day vehicle packages across Nepal.",
    },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const tabParam = url.searchParams.get("tab") ?? TRANSPORT_TABS[0].value;
  const tab = TRANSPORT_TABS.find((t) => t.value === tabParam) ?? TRANSPORT_TABS[0];

  const [categories, rawResults] = await Promise.all([
    vehicleCategoriesApi.list(),
    "category" in tab
      ? listPackages({ category: tab.category })
      : listPublishedVehicles(tab.tripType),
  ]);

  const mode = "category" in tab ? "packages" : "vehicles";
  const results =
    mode === "vehicles"
      ? (rawResults as Awaited<ReturnType<typeof listPublishedVehicles>>).map((v) => ({
          ...v,
          coverImageUrl: r2PublicUrl(v.coverImageKey),
        }))
      : rawResults;

  return { categories, results, tab: tab.value, mode };
}

const TAB_ICONS: Record<string, typeof HelicopterIcon> = {
  heli_tour: HelicopterIcon,
  transfers: CarIcon,
  day_tours: MapPinIcon,
  tour_packages: BusIcon,
};

function CategoryPricingCards({
  categories,
}: {
  categories: { id: string; name: string; maxPassengers: number | null; dailyRateCents: number | null; halfDayRateCents: number | null; monthlyRateCents: number | null; overnightRateCents: number | null }[];
}) {
  if (categories.length === 0) return null;
  return (
    <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
      {categories
        .filter((c) => c.dailyRateCents != null)
        .map((c) => (
          <div key={c.id} className="rounded-xl border bg-white p-4 dark:bg-gray-900">
            <p className="font-semibold">
              {c.name} with driver
              {c.maxPassengers ? (
                <span className="ml-1 text-xs font-normal text-gray-500">
                  up to {c.maxPassengers} passengers
                </span>
              ) : null}
            </p>
            <p className="mt-1 text-2xl font-bold text-orange-600">
              ${(c.dailyRateCents! / 100).toLocaleString()}
              <span className="text-sm font-normal text-gray-500">/day</span>
            </p>
            <ul className="mt-2 space-y-0.5 text-xs text-gray-500">
              {c.halfDayRateCents != null ? <li>Half day (4 hrs): ${c.halfDayRateCents / 100}</li> : null}
              {c.monthlyRateCents != null ? <li>Monthly (30 days): ${c.monthlyRateCents / 100}</li> : null}
              {c.overnightRateCents != null ? (
                <li>Driver overnight: ${c.overnightRateCents / 100}/night</li>
              ) : null}
            </ul>
          </div>
        ))}
    </div>
  );
}

function VehicleCard({
  v,
}: {
  v: {
    slug: string | null;
    title: string;
    vehicleTypeLabel: string;
    fromLocation: string | null;
    toLocation: string | null;
    distanceLabel: string | null;
    coverImageUrl: string | null;
    priceCents: number;
    priceUnit: "vehicle" | "person";
    isFromPrice: boolean;
  };
}) {
  if (!v.slug) return null;
  const routeLabel = v.fromLocation && v.toLocation ? `${v.fromLocation} → ${v.toLocation}` : v.title;
  return (
    <Link to={`/transport/${v.slug}`}>
      <Card className="overflow-hidden transition-shadow hover:shadow-lg">
        <div className="aspect-[4/3] w-full overflow-hidden bg-gray-100 dark:bg-gray-800">
          {v.coverImageUrl ? (
            <img src={v.coverImageUrl} alt={routeLabel} className="h-full w-full object-cover" loading="lazy" />
          ) : (
            <ImagePlaceholder logoClassName="h-10" />
          )}
        </div>
        <CardContent className="space-y-1.5 p-3">
          <p className="line-clamp-2 text-sm font-semibold leading-snug">{routeLabel}</p>
          <p className="text-xs text-gray-500">
            {v.vehicleTypeLabel}
            {v.distanceLabel ? ` · ${v.distanceLabel}` : ""}
          </p>
          <p className="pt-1 text-sm">
            <span className="text-gray-500">{v.isFromPrice ? "from " : ""}</span>
            <span className="font-bold">${(v.priceCents / 100).toLocaleString()}</span>
            <span className="text-xs text-gray-500">
              {v.priceUnit === "person" ? " / person" : " / vehicle"}
            </span>
          </p>
        </CardContent>
      </Card>
    </Link>
  );
}

export default function Transport({ loaderData }: Route.ComponentProps) {
  const { categories, results, tab, mode } = loaderData;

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
            Heli tours, private transfers, day tours & multi-day vehicle packages — book your way around Nepal.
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
        <CategoryPricingCards categories={categories} />

        <p className="mb-4 text-sm text-gray-500">
          {results.length} option{results.length === 1 ? "" : "s"} found
        </p>

        {results.length === 0 ? (
          <p className="text-gray-500">
            No {TRANSPORT_TABS.find((t) => t.value === tab)?.label.toLowerCase()} available yet.
          </p>
        ) : mode === "packages" ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {(results as Parameters<typeof PackageCard>[0]["pkg"][]).map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {(
              results as unknown as {
                id: string;
                slug: string | null;
                title: string;
                vehicleTypeLabel: string;
                fromLocation: string | null;
                toLocation: string | null;
                distanceLabel: string | null;
                coverImageUrl: string | null;
                priceCents: number;
                priceUnit: "vehicle" | "person";
                isFromPrice: boolean;
              }[]
            ).map((v) => (
              <VehicleCard key={v.id} v={v} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
