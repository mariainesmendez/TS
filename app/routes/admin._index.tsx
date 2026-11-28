import type { Route } from "./+types/admin._index";
import { getAdminStats } from "~/lib/admin.server";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";

export function meta() {
  return [{ title: "Admin overview — Tripshor" }];
}

export async function loader() {
  const stats = await getAdminStats();
  return stats;
}

export default function AdminOverview({ loaderData }: Route.ComponentProps) {
  const { vendorCount, pendingVendorCount, packageCount, bookingCount } = loaderData;

  const cards = [
    { label: "Vendors", value: vendorCount },
    { label: "Pending approval", value: pendingVendorCount },
    { label: "Packages", value: packageCount },
    { label: "Bookings", value: bookingCount },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      {cards.map((c) => (
        <Card key={c.label}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              {c.label}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold">{c.value}</CardContent>
        </Card>
      ))}
    </div>
  );
}
