import { Link, useFetcher } from "react-router";
import { Card, CardContent } from "~/components/ui/card";
import { Badge } from "~/components/ui/badge";
import { ImagePlaceholder } from "~/components/image-placeholder";
import { HeartIcon } from "~/components/icons";
import { cn } from "~/lib/utils";
import type { packages } from "~/db/schema";

type Package = typeof packages.$inferSelect & { coverImageUrl: string | null };

export function formatPrice(cents: number, currency: string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

export function PackageCard({
  pkg,
  wishlisted = false,
}: {
  pkg: Package;
  wishlisted?: boolean;
}) {
  const fetcher = useFetcher();
  const pendingValue = fetcher.formData?.get("packageId") === pkg.id;
  const isWishlisted = pendingValue ? !wishlisted : wishlisted;

  return (
    <div className="group relative">
      <Link to={`/packages/${pkg.slug}`} className="block">
        <Card className="overflow-hidden transition-shadow hover:shadow-lg">
          <div className="aspect-[4/3] w-full overflow-hidden bg-gray-100">
            {pkg.coverImageUrl ? (
              <img
                src={pkg.coverImageUrl}
                alt={pkg.title}
                className="h-full w-full object-cover"
                loading="lazy"
              />
            ) : (
              <ImagePlaceholder logoClassName="h-10" />
            )}
          </div>
          <CardContent className="space-y-1.5 p-3">
            <Badge className="bg-orange-600 text-xs text-white hover:bg-orange-600">
              {pkg.destination}
            </Badge>
            <h3 className="line-clamp-2 text-sm font-semibold leading-snug">
              {pkg.title}
            </h3>
            {pkg.ratingCount > 0 ? (
              <p className="text-xs text-gray-500">
                ★ {(pkg.ratingAvg / 100).toFixed(1)} ({pkg.ratingCount})
              </p>
            ) : null}
            <p className="pt-1 text-sm">
              {pkg.basePriceCents > 0 ? (
                <>
                  <span className="text-gray-500">from </span>
                  <span className="font-bold">
                    {formatPrice(pkg.basePriceCents, pkg.currency)}
                  </span>
                </>
              ) : (
                <span className="font-bold">Inquire for pricing</span>
              )}
            </p>
          </CardContent>
        </Card>
      </Link>

      <fetcher.Form method="post" action="/wishlist/toggle" className="absolute top-2 right-2 z-10">
        <input type="hidden" name="packageId" value={pkg.id} />
        <button
          type="submit"
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur-sm transition-colors hover:bg-white dark:bg-gray-900/80"
        >
          <HeartIcon
            className={cn(
              "h-4 w-4",
              isWishlisted ? "fill-orange-600 text-orange-600" : "text-gray-500",
            )}
          />
        </button>
      </fetcher.Form>
    </div>
  );
}
