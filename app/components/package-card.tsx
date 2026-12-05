import { Link } from "react-router";
import { Card, CardContent } from "~/components/ui/card";
import { Badge } from "~/components/ui/badge";
import { ImagePlaceholder } from "~/components/image-placeholder";
import type { packages } from "~/db/schema";

type Package = typeof packages.$inferSelect;

export function formatPrice(cents: number, currency: string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

export function PackageCard({ pkg }: { pkg: Package }) {
  return (
    <Link to={`/packages/${pkg.slug}`}>
      <Card className="overflow-hidden transition-shadow hover:shadow-lg">
        <div className="aspect-[4/3] w-full overflow-hidden bg-gray-100">
          {pkg.coverImageKey ? (
            <img
              src={pkg.coverImageKey}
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
            <span className="text-gray-500">from </span>
            <span className="font-bold">
              {formatPrice(pkg.basePriceCents, pkg.currency)}
            </span>
          </p>
        </CardContent>
      </Card>
    </Link>
  );
}
