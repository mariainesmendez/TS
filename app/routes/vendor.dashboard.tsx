import { Link } from "react-router";
import type { Route } from "./+types/vendor.dashboard";
import {
  requireVendor,
  listVendorPackages,
  getVendorStats,
  getVendorRevenueSeries,
} from "~/lib/vendor.server";
import { formatPrice } from "~/components/package-card";
import { StatCard } from "~/components/dashboard/stat-card";
import { LineChart } from "~/components/dashboard/line-chart";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";
import {
  DollarSignIcon,
  PackageBoxIcon,
  TicketIcon,
  CalendarCheckIcon,
} from "~/components/icons";

export function meta() {
  return [{ title: "Vendor dashboard — Tripshor" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  const { vendor } = await requireVendor(request);
  const [pkgs, stats, revenueSeries] = await Promise.all([
    listVendorPackages(vendor.id),
    getVendorStats(vendor.id),
    getVendorRevenueSeries(vendor.id),
  ]);
  return { vendor, packages: pkgs, stats, revenueSeries };
}

export default function VendorDashboard({ loaderData }: Route.ComponentProps) {
  const { vendor, packages, stats, revenueSeries } = loaderData;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">{vendor.businessName}</h1>
          <p className="text-sm text-gray-500">
            Status: <Badge variant="secondary">{vendor.status}</Badge>
          </p>
        </div>
        <Button asChild>
          <Link to="/vendor/packages/new">Add package</Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total earnings"
          value={formatPrice(stats.totalRevenueCents, "USD")}
          icon={DollarSignIcon}
          color="orange"
        />
        <StatCard
          label="Published packages"
          value={stats.publishedCount.toLocaleString()}
          icon={PackageBoxIcon}
          color="blue"
        />
        <StatCard
          label="Total bookings"
          value={stats.bookingCount.toLocaleString()}
          icon={TicketIcon}
          color="purple"
        />
        <StatCard
          label="Pending bookings"
          value={stats.pendingBookingCount.toLocaleString()}
          icon={CalendarCheckIcon}
          color="green"
        />
      </div>

      <div className="rounded-2xl border bg-white p-5 dark:bg-gray-900">
        <h2 className="mb-4 font-semibold">Earnings, last 6 months</h2>
        <LineChart data={revenueSeries} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Your packages</CardTitle>
        </CardHeader>
        <CardContent>
          {packages.length === 0 ? (
            <p className="text-sm text-gray-500">
              No packages yet.{" "}
              <Link to="/vendor/packages/new" className="underline">
                Create your first one
              </Link>
              .
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Destination</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {packages.map((pkg) => (
                  <TableRow key={pkg.id}>
                    <TableCell className="font-medium">{pkg.title}</TableCell>
                    <TableCell>{pkg.destination}</TableCell>
                    <TableCell>
                      {formatPrice(pkg.basePriceCents, pkg.currency)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          pkg.status === "published" ? "default" : "secondary"
                        }
                      >
                        {pkg.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button asChild variant="ghost" size="sm">
                        <Link to={`/vendor/packages/${pkg.id}/edit`}>Edit</Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
