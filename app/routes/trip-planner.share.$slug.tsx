import { data } from "react-router";
import type { Route } from "./+types/trip-planner.share.$slug";
import { getTripByShareSlug, TripPlannerError } from "~/lib/trip-planner.server";
import { formatPrice, useCurrency } from "~/lib/currency";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "~/components/ui/accordion";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "~/components/ui/tabs";
import { TripRouteMap } from "~/components/trip-planner/route-map";
import { buildMeta } from "~/lib/seo";
import { MapIcon } from "~/components/icons";

export function meta({ data }: Route.MetaArgs) {
  const title = data?.trip ? `${data.trip.title} | Tripshor AI Trip Planner` : "Shared trip | Tripshor";
  return buildMeta({ title, description: "A shared Tripshor AI trip itinerary for Nepal.", path: "" });
}

export async function loader({ params }: Route.LoaderArgs) {
  try {
    return await getTripByShareSlug(params.slug);
  } catch (err) {
    if (err instanceof TripPlannerError && err.code === "not_found") {
      throw data({ message: "This shared trip link is invalid or has expired." }, { status: 404 });
    }
    throw err;
  }
}

export default function SharedTrip({ loaderData }: Route.ComponentProps) {
  const { trip, days, budgetEntries } = loaderData;
  const currency = useCurrency();
  const destinationsList = JSON.parse(trip.destinationsJson) as string[];
  const totalBudget = trip.estimatedTotalBudgetCents ?? 0;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-4 rounded-xl border border-orange-200 bg-orange-50 p-3 text-center text-sm text-orange-800 dark:border-orange-900 dark:bg-orange-950/30 dark:text-orange-300">
        You're viewing a shared, read-only Tripshor AI itinerary.
      </div>

      <div className="rounded-2xl border bg-white p-6 shadow-sm sm:p-8 dark:bg-gray-900">
        <h1 className="text-2xl font-bold">{trip.title}</h1>
        <p className="mt-1 text-sm text-gray-500">{destinationsList.join(", ") || "Nepal"}</p>
        <div className="mt-6 grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
          <div>
            <p className="text-xs text-gray-500">Duration</p>
            <p className="font-semibold">{trip.durationDays ?? days.length} days</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Travelers</p>
            <p className="font-semibold">{trip.adults + trip.children} ({trip.travelerType})</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Travel style</p>
            <p className="font-semibold">{trip.travelStyle ?? "—"}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Est. total budget</p>
            <p className="font-semibold">{formatPrice(totalBudget, currency)}</p>
          </div>
        </div>
      </div>

      <Tabs defaultValue="itinerary" className="mt-8">
        <TabsList>
          <TabsTrigger value="itinerary">Itinerary</TabsTrigger>
          <TabsTrigger value="map">
            <MapIcon className="mr-1.5 h-4 w-4" /> Map
          </TabsTrigger>
          <TabsTrigger value="budget">Budget</TabsTrigger>
        </TabsList>

        <TabsContent value="itinerary" className="mt-6">
          <Accordion type="multiple" defaultValue={days.map((d) => d.id)} className="rounded-2xl border bg-white px-6 dark:bg-gray-900">
            {days.map((day) => (
              <AccordionItem key={day.id} value={day.id}>
                <AccordionTrigger>
                  Day {day.dayNumber}: {day.title} — {day.destination}
                </AccordionTrigger>
                <AccordionContent>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <p className="mb-1 text-xs font-semibold tracking-wide text-gray-500 uppercase">Morning</p>
                      <ul className="list-inside list-disc space-y-1 text-sm">
                        {day.morningActivities.map((a, i) => <li key={i}>{a}</li>)}
                      </ul>
                    </div>
                    <div>
                      <p className="mb-1 text-xs font-semibold tracking-wide text-gray-500 uppercase">Afternoon</p>
                      <ul className="list-inside list-disc space-y-1 text-sm">
                        {day.afternoonActivities.map((a, i) => <li key={i}>{a}</li>)}
                      </ul>
                    </div>
                    <div>
                      <p className="mb-1 text-xs font-semibold tracking-wide text-gray-500 uppercase">Evening</p>
                      <ul className="list-inside list-disc space-y-1 text-sm">
                        {day.eveningActivities.map((a, i) => <li key={i}>{a}</li>)}
                      </ul>
                    </div>
                  </div>
                  <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                    {day.recommendedTransport ? <p><strong>Transport:</strong> {day.recommendedTransport}</p> : null}
                    {day.accommodationRecommendation ? <p><strong>Stay:</strong> {day.accommodationRecommendation}</p> : null}
                    <p><strong>Est. daily budget:</strong> {formatPrice(day.dailyBudgetCents, currency)}</p>
                  </div>
                  {day.recommendations.length > 0 ? (
                    <div className="mt-4 flex flex-wrap gap-3">
                      {day.recommendations.map((rec) => (
                        <a key={rec.id} href={rec.href} className="flex w-56 items-center gap-3 rounded-xl border p-3 hover:shadow-md">
                          {rec.imageUrl ? (
                            <img src={rec.imageUrl} alt={rec.title} className="h-12 w-12 rounded-lg object-cover" loading="lazy" />
                          ) : (
                            <div className="h-12 w-12 shrink-0 rounded-lg bg-gray-100 dark:bg-gray-800" />
                          )}
                          <div className="min-w-0">
                            <p className="truncate text-xs font-medium">{rec.title}</p>
                            <p className="text-xs text-gray-500 capitalize">{rec.category}</p>
                          </div>
                        </a>
                      ))}
                    </div>
                  ) : null}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </TabsContent>

        <TabsContent value="map" className="mt-6">
          <TripRouteMap destinations={days.map((d) => d.destination)} />
        </TabsContent>

        <TabsContent value="budget" className="mt-6 rounded-2xl border bg-white p-6 dark:bg-gray-900">
          <div className="space-y-2">
            {budgetEntries.map((entry) => (
              <div key={entry.id} className="flex items-center justify-between text-sm">
                <span className="capitalize">{entry.label}</span>
                <span className="font-medium">{formatPrice(entry.amountCents, currency)}</span>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
