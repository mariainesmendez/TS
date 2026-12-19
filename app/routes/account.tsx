import { Link } from "react-router";
import type { Route } from "./+types/account";
import { requireUserOrRedirect } from "~/lib/session.server";
import { listUserBookings } from "~/lib/account.server";
import { formatPrice } from "~/components/package-card";
import { Badge } from "~/components/ui/badge";
import { Avatar, AvatarFallback } from "~/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { TicketIcon, DollarSignIcon, CalendarCheckIcon } from "~/components/icons";

export function meta() {
  return [
    { title: "My Account — Tripshor" },
    { name: "robots", content: "noindex, follow" },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireUserOrRedirect(request);
  const bookings = await listUserBookings(user.id);
  return { user, bookings };
}

function statusVariant(status: string): "default" | "secondary" | "destructive" | "outline" {
  if (status === "confirmed" || status === "completed") return "default";
  if (status === "cancelled" || status === "refunded") return "destructive";
  return "secondary";
}

export default function Account({ loaderData }: Route.ComponentProps) {
  const { user, bookings } = loaderData;

  const initials = user.name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const totalSpentCents = bookings
    .filter((b) => b.status !== "cancelled")
    .reduce((sum, b) => sum + b.totalCents, 0);
  const upcoming = bookings
    .filter((b) => b.status !== "cancelled" && b.travelDate >= new Date().toISOString().slice(0, 10))
    .sort((a, b) => a.travelDate.localeCompare(b.travelDate))[0];

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8">
      <div className="flex items-center gap-4">
        <Avatar size="lg" className="size-16">
          <AvatarFallback className="bg-orange-100 text-xl font-semibold text-orange-700 dark:bg-orange-950 dark:text-orange-300">
            {initials || "?"}
          </AvatarFallback>
        </Avatar>
        <div>
          <h1 className="text-xl font-semibold">{user.name}</h1>
          <p className="text-sm text-gray-500">{user.email}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-orange-100 text-orange-600 dark:bg-orange-950 dark:text-orange-400">
              <TicketIcon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Total bookings</p>
              <p className="text-lg font-semibold">{bookings.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-orange-100 text-orange-600 dark:bg-orange-950 dark:text-orange-400">
              <DollarSignIcon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Total spent</p>
              <p className="text-lg font-semibold">
                {totalSpentCents > 0 ? formatPrice(totalSpentCents, bookings[0]?.currency ?? "USD") : "—"}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-orange-100 text-orange-600 dark:bg-orange-950 dark:text-orange-400">
              <CalendarCheckIcon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Next trip</p>
              <p className="text-lg font-semibold">{upcoming?.travelDate ?? "—"}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>AI Trip Planner</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-500">
            View or create AI-generated itineraries.{" "}
            <Link to="/account/trips" className="text-orange-600 hover:underline">
              My saved trips
            </Link>{" "}
            ·{" "}
            <Link to="/trip-planner" className="text-orange-600 hover:underline">
              Plan a new trip
            </Link>
          </p>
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
            <div className="divide-y">
              {bookings.map((b) => (
                <div
                  key={b.id}
                  className="flex flex-col gap-2 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <Link
                      to={`/packages/${b.packageSlug}`}
                      className="font-medium hover:text-orange-600 hover:underline"
                    >
                      {b.packageTitle}
                    </Link>
                    <p className="mt-0.5 text-xs text-gray-500">
                      {b.travelDate} · {b.pax} {b.pax === 1 ? "pax" : "pax"} ·{" "}
                      <Link to={`/bookings/${b.voucherCode}`} className="font-mono hover:underline">
                        {b.voucherCode}
                      </Link>
                    </p>
                  </div>
                  <div className="flex items-center gap-3 sm:flex-col sm:items-end sm:gap-1">
                    <p className="text-sm font-semibold">{formatPrice(b.totalCents, b.currency)}</p>
                    <Badge variant={statusVariant(b.status)}>{b.status}</Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
