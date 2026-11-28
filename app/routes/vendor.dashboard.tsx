import { Link } from "react-router";
import type { Route } from "./+types/vendor.dashboard";
import { requireVendor } from "~/lib/vendor.server";
import { listVendorPackages } from "~/lib/vendor.server";
import { formatPrice } from "~/components/package-card";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";

export function meta() {
  return [{ title: "Vendor dashboard — Tripshor" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  const { vendor } = await requireVendor(request);
  const pkgs = await listVendorPackages(vendor.id);
  return { vendor, packages: pkgs };
}

export default function VendorDashboard({ loaderData }: Route.ComponentProps) {
  const { vendor, packages } = loaderData;
  const published = packages.filter((p) => p.status === "published").length;
  const drafts = packages.filter((p) => p.status === "draft").length;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">{vendor.businessName}</h1>
          <p className="text-sm text-gray-500">
            Status: <Badge variant="secondary">{vendor.status}</Badge>
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link to="/vendor/bookings">Bookings</Link>
          </Button>
          <Button asChild>
            <Link to="/vendor/packages/new">Add package</Link>
          </Button>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              Total packages
            </CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold">
            {packages.length}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              Published
            </CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold">{published}</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              Drafts
            </CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold">{drafts}</CardContent>
        </Card>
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
