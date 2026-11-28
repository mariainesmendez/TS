import type { Route } from "./+types/vendor.bookings";
import { requireVendor, listVendorBookings } from "~/lib/vendor.server";
import { formatPrice } from "~/components/package-card";
import { Badge } from "~/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";

export function meta() {
  return [{ title: "Bookings — Tripshor Vendor" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  const { vendor } = await requireVendor(request);
  const bookings = await listVendorBookings(vendor.id);
  return { bookings };
}

export default function VendorBookings({ loaderData }: Route.ComponentProps) {
  const { bookings } = loaderData;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle>Bookings</CardTitle>
        </CardHeader>
        <CardContent>
          {bookings.length === 0 ? (
            <p className="text-sm text-gray-500">No bookings yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Voucher</TableHead>
                  <TableHead>Package</TableHead>
                  <TableHead>Traveler</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Pax</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bookings.map((b) => (
                  <TableRow key={b.id}>
                    <TableCell className="font-mono text-xs">
                      {b.voucherCode}
                    </TableCell>
                    <TableCell>{b.packageTitle}</TableCell>
                    <TableCell>
                      {b.customerName}
                      <div className="text-xs text-gray-400">
                        {b.customerEmail}
                      </div>
                    </TableCell>
                    <TableCell>{b.travelDate}</TableCell>
                    <TableCell>{b.pax}</TableCell>
                    <TableCell>{formatPrice(b.totalCents, b.currency)}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{b.status}</Badge>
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
