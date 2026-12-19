import { Link } from "react-router";
import type { Route } from "./+types/account.trips";
import { requireUserOrRedirect } from "~/lib/session.server";
import { listUserTrips } from "~/lib/trip-planner.server";
import { formatPrice, useCurrency } from "~/lib/currency";
import { Card, CardContent } from "~/components/ui/card";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";

export function meta() {
  return [
    { title: "My AI Trips — Tripshor" },
    { name: "robots", content: "noindex, follow" },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireUserOrRedirect(request);
  const trips = await listUserTrips(user.id);
  return { trips };
}

export default function AccountTrips({ loaderData }: Route.ComponentProps) {
  const { trips } = loaderData;
  const currency = useCurrency();

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">My AI Trips</h1>
        <Button asChild>
          <Link to="/trip-planner">Plan a new trip</Link>
        </Button>
      </div>

      {trips.length === 0 ? (
        <p className="text-sm text-gray-500">
          You haven't saved any AI trips yet.{" "}
          <Link to="/trip-planner" className="text-orange-600 hover:underline">
            Start planning
          </Link>
          .
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {trips.map((trip) => {
            const destinations = JSON.parse(trip.destinationsJson) as string[];
            return (
              <Link key={trip.id} to={`/trip-planner/trips/${trip.id}`}>
                <Card className="h-full transition-shadow hover:shadow-md">
                  <CardContent className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold">{trip.title}</p>
                      <Badge variant={trip.status === "ready" ? "default" : trip.status === "failed" ? "destructive" : "secondary"}>
                        {trip.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-500">{destinations.join(", ") || "Nepal"}</p>
                    <div className="flex items-center justify-between text-sm">
                      <span>{trip.durationDays ?? "—"} days</span>
                      {trip.estimatedTotalBudgetCents ? (
                        <span className="font-medium">{formatPrice(trip.estimatedTotalBudgetCents, currency)}</span>
                      ) : null}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
