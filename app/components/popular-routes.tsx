import { Link } from "react-router";
import { Card, CardContent } from "~/components/ui/card";
import { formatPrice, useCurrency } from "~/lib/currency";

export type PopularRoute = {
  from: string;
  to: string;
  vehicleTypeLabel: string;
  priceCents: number;
  priceUnit: "vehicle" | "person";
};

export function PopularRoutes({
  routes,
  basePath,
}: {
  routes: PopularRoute[];
  basePath: string;
}) {
  const currency = useCurrency();
  if (routes.length === 0) return null;

  return (
    <section className="mx-auto max-w-6xl px-4 py-8">
      <h2 className="mb-4 text-lg font-semibold">Popular routes</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {routes.map((r) => (
          <Link key={`${r.from}-${r.to}`} to={`${basePath}?from=${encodeURIComponent(r.from)}&to=${encodeURIComponent(r.to)}`}>
            <Card className="transition-shadow hover:shadow-md">
              <CardContent className="space-y-1 p-3.5">
                <p className="text-sm font-semibold leading-snug">
                  {r.from} → {r.to}
                </p>
                <p className="text-xs text-gray-500">{r.vehicleTypeLabel}</p>
                <p className="pt-1 text-sm">
                  <span className="text-gray-500">from </span>
                  <span className="font-bold text-orange-600">
                    {formatPrice(r.priceCents, currency)}
                  </span>
                  <span className="text-xs text-gray-500">
                    {r.priceUnit === "person" ? " / person" : " / vehicle"}
                  </span>
                </p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </section>
  );
}
