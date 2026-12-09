import { Link } from "react-router";
import type { Route } from "./+types/account";
import { requireUserOrRedirect } from "~/lib/session.server";
import { listUserBookings } from "~/lib/account.server";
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
  return [{ title: "My Account — Tripshor" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireUserOrRedirect(request);
  const bookings = await listUserBookings(user.id);
  return { user, bookings };
}

export default function Account({ loaderData }: Route.ComponentProps) {
  const { user, bookings } = loaderData;

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle>My Account</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1 text-sm">
          <p className="font-medium">{user.name}</p>
          <p className="text-gray-500">{user.email}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>My Bookings</CardTitle>
        </CardHeader>
        <CardContent>
          {bookings.length === 0 ? (
            <p className="text-sm text-gray-500">
              You haven&apos;t booked anything yet.{" "}
              <Link to="/" className="text-orange-600 hover:underline">
                Explore packages
              </Link>
              .
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Voucher</TableHead>
                  <TableHead>Package</TableHead>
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
                      <Link to={`/bookings/${b.voucherCode}`} className="hover:underline">
                        {b.voucherCode}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Link to={`/packages/${b.packageSlug}`} className="hover:underline">
                        {b.packageTitle}
                      </Link>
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
