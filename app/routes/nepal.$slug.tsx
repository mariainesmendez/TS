import { Link } from "react-router";
import type { Route } from "./+types/nepal.$slug";
import { findTaxonomyBySlug } from "~/lib/taxonomies.server";
import { searchPackagesByKeyword } from "~/lib/packages.server";
import { getSession } from "~/lib/session.server";
import { listWishlistedPackageIds } from "~/lib/wishlist.server";
import { PackageCard } from "~/components/package-card";

export function meta({ loaderData }: Route.MetaArgs) {
  if (!loaderData) return [{ title: "Tripshor" }];
  const { entry } = loaderData;
  const title = entry.title || `${entry.name} in Nepal`;
  const description = entry.description || `Explore ${entry.name} options in Nepal with Tripshor.`;
  return [
    { title: `${title} — Tripshor` },
    { name: "description", content: description },
  ];
}

export async function loader({ request, params }: Route.LoaderArgs) {
  const found = await findTaxonomyBySlug(params.slug);
  if (!found) throw new Response("Not found", { status: 404 });

  const { entry } = found;
  const results = await searchPackagesByKeyword(entry.name);

  const session = await getSession(request);
  const wishlistedIds = session?.user
    ? await listWishlistedPackageIds(session.user.id)
    : new Set<string>();

  return { entry, results, wishlistedIds: [...wishlistedIds] };
}

export default function NepalTaxonomyPage({ loaderData }: Route.ComponentProps) {
  const { entry, results, wishlistedIds } = loaderData;
  const wishlistedSet = new Set(wishlistedIds);
  const title = entry.title || `${entry.name} in Nepal`;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-2xl font-semibold sm:text-3xl">{title}</h1>
      {entry.description ? (
        <p className="mt-3 max-w-2xl text-gray-600 dark:text-gray-400">{entry.description}</p>
      ) : null}

      <div className="mt-8">
        {results.length === 0 ? (
          <div className="rounded-xl border bg-gray-50 p-8 text-center dark:bg-gray-900/40">
            <p className="text-gray-500">No packages listed for {entry.name} yet.</p>
            <p className="mt-1 text-sm text-gray-400">Check back soon, or browse all packages.</p>
            <Link to="/search" className="mt-4 inline-block text-sm font-medium text-orange-600 underline">
              Browse all packages
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {results.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} wishlisted={wishlistedSet.has(pkg.id)} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
