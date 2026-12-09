import type { Route } from "./+types/wishlist";
import { requireUserOrRedirect } from "~/lib/session.server";
import { listWishlistPackages } from "~/lib/wishlist.server";
import { PackageCard } from "~/components/package-card";

export function meta() {
  return [
    { title: "My Wishlist — Tripshor" },
    { name: "robots", content: "noindex, follow" },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireUserOrRedirect(request);
  const packages = await listWishlistPackages(user.id);
  return { packages };
}

export default function Wishlist({ loaderData }: Route.ComponentProps) {
  const { packages } = loaderData;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-semibold">My Wishlist</h1>
      <p className="mt-1 text-sm text-gray-500">
        Packages you&apos;ve saved for later.
      </p>

      {packages.length === 0 ? (
        <p className="mt-8 text-gray-500">
          You haven&apos;t saved any packages yet. Tap the heart on a package to
          add it here.
        </p>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {packages.map((pkg) => (
            <PackageCard key={pkg.id} pkg={pkg} wishlisted />
          ))}
        </div>
      )}
    </div>
  );
}
