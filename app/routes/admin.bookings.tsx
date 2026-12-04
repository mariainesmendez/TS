import { Form, data } from "react-router";
import type { Route } from "./+types/admin.bookings";
import { listAllBookings, adminSetBookingStatus, requireAdmin } from "~/lib/admin.server";
import { formatPrice } from "~/components/package-card";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";

export function meta() {
  return [{ title: "Bookings — Tripshor Admin" }];
}

export async function loader() {
  const bookings = await listAllBookings();
  return { bookings };
}

export async function action({ request }: Route.ActionArgs) {
  await requireAdmin(request);
  const form = await request.formData();
  const bookingId = String(form.get("bookingId") ?? "");
  const status = String(form.get("status") ?? "") as
    | "pending"
    | "confirmed"
    | "cancelled"
    | "completed"
    | "refunded";

  const valid = ["pending", "confirmed", "cancelled", "completed", "refunded"];
  if (!bookingId || !valid.includes(status)) {
    return data({ error: "Invalid request." }, { status: 400 });
  }
  await adminSetBookingStatus(bookingId, status);
  return null;
}

export default function AdminBookings({ loaderData }: Route.ComponentProps) {
  const { bookings } = loaderData;

  return (
    <div className="rounded-2xl border bg-white p-5 dark:bg-gray-900">
    <h1 className="mb-4 text-lg font-semibold">Bookings</h1>
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Voucher</TableHead>
          <TableHead>Package</TableHead>
          <TableHead>Vendor</TableHead>
          <TableHead>Traveler</TableHead>
          <TableHead>Total</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {bookings.map((b) => (
          <TableRow key={b.id}>
            <TableCell className="font-mono text-xs">{b.voucherCode}</TableCell>
            <TableCell>{b.packageTitle}</TableCell>
            <TableCell className="text-sm text-gray-500">{b.vendorName}</TableCell>
            <TableCell>{b.customerName}</TableCell>
            <TableCell>{formatPrice(b.totalCents, b.currency)}</TableCell>
            <TableCell>
              <Badge variant="secondary">{b.status}</Badge>
            </TableCell>
            <TableCell className="text-right">
              <div className="flex justify-end gap-1">
                {b.status !== "cancelled" && b.status !== "refunded" ? (
                  <>
                    <Form method="post">
                      <input type="hidden" name="bookingId" value={b.id} />
                      <input type="hidden" name="status" value="confirmed" />
                      <Button type="submit" size="sm" variant="outline">
                        Confirm
                      </Button>
                    </Form>
                    <Form method="post">
                      <input type="hidden" name="bookingId" value={b.id} />
                      <input type="hidden" name="status" value="refunded" />
                      <Button type="submit" size="sm" variant="outline">
                        Refund
                      </Button>
                    </Form>
                  </>
                ) : null}
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
    </div>
  );
}
