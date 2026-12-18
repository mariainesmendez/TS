import { Link } from "react-router";
import { Card, CardContent } from "~/components/ui/card";
import { ImagePlaceholder } from "~/components/image-placeholder";
import { formatPrice, useCurrency } from "~/lib/currency";

export type VehicleCardData = {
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

export function VehicleCard({ v }: { v: VehicleCardData }) {
  const currency = useCurrency();
  const routeLabel = v.fromLocation && v.toLocation ? `${v.fromLocation} → ${v.toLocation}` : v.title;
  const body = (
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
          <span className="font-bold">{formatPrice(v.priceCents, currency)}</span>
          <span className="text-xs text-gray-500">{v.priceUnit === "person" ? " / person" : " / vehicle"}</span>
        </p>
      </CardContent>
    </Card>
  );

  if (!v.slug) return body;
  return <Link to={`/transport/${v.slug}`}>{body}</Link>;
}
