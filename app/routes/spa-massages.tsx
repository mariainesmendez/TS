import { Link } from "react-router";
import type { Route } from "./+types/spa-massages";
import { listPackages } from "~/lib/packages.server";
import { getSession } from "~/lib/session.server";
import { listWishlistedPackageIds } from "~/lib/wishlist.server";
import { SUBCATEGORIES } from "~/lib/constants";
import { PackageCard } from "~/components/package-card";
import { cn } from "~/lib/utils";
import { buildMeta } from "~/lib/seo";

export function meta({ loaderData }: Route.MetaArgs) {
  const subcategory = loaderData?.subcategory;

  const title = subcategory
    ? `Spa & Massages in ${subcategory} — Tripshor`
    : "Wellness Spa & Massages in Nepal — Tripshor";
  const description = subcategory
    ? `Book spa treatments and massages in ${subcategory}, Nepal.`
    : "Book spa treatments and massages in Kathmandu, Pokhara and beyond.";

  const path = subcategory
    ? `/spa-massages?subcategory=${encodeURIComponent(subcategory)}`
    : "/spa-massages";

  return buildMeta({ title, description, path });
}

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const subcategory = url.searchParams.get("subcategory") ?? undefined;

  const [results, session] = await Promise.all([
    listPackages({ category: "spa_massages", subcategory }),
    getSession(request),
  ]);
  const wishlistedIds = session?.user
    ? await listWishlistedPackageIds(session.user.id)
    : new Set<string>();

  return { results, subcategory, wishlistedIds: [...wishlistedIds] };
}

export default function SpaMassages({ loaderData }: Route.ComponentProps) {
  const { results, subcategory, wishlistedIds } = loaderData;
  const wishlistedSet = new Set(wishlistedIds);
  const cities = SUBCATEGORIES.spa_massages;

  return (
    <div>
      <section className="relative overflow-hidden border-b">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=2000&q=80&auto=format&fit=crop"
            alt="Spa treatment room"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/60" />
        </div>

        <div className="relative px-4 py-16 text-center text-white sm:py-20">
          <h1 className="text-3xl font-bold tracking-tight drop-shadow sm:text-4xl">
            Wellness Spa & Massages in Nepal
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-white/90 drop-shadow">
            Unwind with a spa treatment or massage after a day of travel.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-6">
        <div className="mb-6 flex gap-2 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <Link
            to="/spa-massages"
            className={cn(
              "shrink-0 rounded-full border px-3.5 py-2 text-sm font-medium whitespace-nowrap transition-colors",
              !subcategory
                ? "border-orange-600 bg-orange-50 text-orange-700 dark:bg-orange-950/40 dark:text-orange-400"
                : "text-gray-700 dark:text-gray-300",
            )}
          >
            All cities
          </Link>
          {cities.map((city) => (
            <Link
              key={city}
              to={`/spa-massages?subcategory=${encodeURIComponent(city)}`}
              className={cn(
                "shrink-0 rounded-full border px-3.5 py-2 text-sm font-medium whitespace-nowrap transition-colors",
                subcategory === city
                  ? "border-orange-600 bg-orange-50 text-orange-700 dark:bg-orange-950/40 dark:text-orange-400"
                  : "text-gray-700 dark:text-gray-300",
              )}
            >
              {city}
            </Link>
          ))}
        </div>

        <p className="mb-4 text-sm text-gray-500">
          {results.length} experience{results.length === 1 ? "" : "s"} found
        </p>

        {results.length === 0 ? (
          <p className="text-gray-500">No spa & massage experiences available yet. Check back soon.</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {results.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} wishlisted={wishlistedSet.has(pkg.id)} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
