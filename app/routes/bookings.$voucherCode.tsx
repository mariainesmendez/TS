import type { Route } from "./+types/bookings.$voucherCode";
import { getDb } from "~/db/client";
import { bookings, packages } from "~/db/schema";
import { eq } from "drizzle-orm";
import { formatPrice } from "~/components/package-card";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";

export function meta() {
  return [
    { title: "Booking confirmed — Tripshor" },
    { name: "robots", content: "noindex, follow" },
  ];
}

export async function loader({ params }: Route.LoaderArgs) {
  const db = getDb();
  const booking = await db.query.bookings.findFirst({
    where: (b, { eq }) => eq(b.voucherCode, params.voucherCode),
  });
  if (!booking) throw new Response("Not found", { status: 404 });

  const pkg = await db.query.packages.findFirst({
    where: eq(packages.id, booking.packageId),
  });

  return { booking, pkg };
}

export default function BookingConfirmation({ loaderData }: Route.ComponentProps) {
  const { booking, pkg } = loaderData;

  return (
    <div className="mx-auto max-w-lg px-4 py-12">
      <Card>
        <CardHeader>
          <CardTitle>Booking received 🎉</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>
            <span className="text-gray-500">Voucher code: </span>
            <span className="font-mono font-semibold">{booking.voucherCode}</span>
          </p>
          {pkg ? <p className="font-medium">{pkg.title}</p> : null}
          <p>Travel date: {booking.travelDate}</p>
          <p>Travelers: {booking.pax}</p>
          <p>
            Total: {formatPrice(booking.totalCents, booking.currency)}
          </p>
          <p className="text-gray-500">Status: {booking.status}</p>
        </CardContent>
      </Card>
    </div>
  );
}
