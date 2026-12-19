import { useState } from "react";
import { Link, useFetcher, data } from "react-router";
import type { Route } from "./+types/trip-planner.trips.$id";
import { getSession } from "~/lib/session.server";
import {
  getTripWithDetails,
  claimPendingTrip,
  createShareLink,
  deleteTrip,
  duplicateTrip,
  regenerateTripPlan,
  regenerateSingleDay,
  sendChatMessage,
  TripPlannerError,
} from "~/lib/trip-planner.server";
import { formatPrice, useCurrency } from "~/lib/currency";
import { Button } from "~/components/ui/button";
import { Textarea } from "~/components/ui/textarea";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "~/components/ui/accordion";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "~/components/ui/tabs";
import { TripRouteMap } from "~/components/trip-planner/route-map";
import { buildMeta } from "~/lib/seo";
import { MapIcon, SparklesIcon, ShareIcon, CopyIcon, TrashIcon, RefreshIcon } from "~/components/icons";

export function meta({ data }: Route.MetaArgs) {
  const title = data?.trip ? `${data.trip.title} | Tripshor AI Trip Planner` : "Trip Planner | Tripshor";
  return buildMeta({ title, description: "An AI-generated Nepal trip itinerary from Tripshor.", path: `/trip-planner/trips/${data?.trip?.id ?? ""}` });
}

const SUGGESTED_CHAT_QUESTIONS = [
  "Can you make this trip cheaper?",
  "Add one more day",
  "Find a private jeep for this route",
  "Suggest a good trekking package",
  "Replace expensive hotels with budget accommodation",
  "Make this trip suitable for my family",
];

export async function loader({ request, params }: Route.LoaderArgs) {
  const session = await getSession(request);
  const userId = session?.user?.id ?? null;

  let details;
  try {
    details = await getTripWithDetails(params.id);
  } catch (err) {
    if (err instanceof TripPlannerError && err.code === "not_found") {
      throw data({ message: "Trip not found." }, { status: 404 });
    }
    throw err;
  }

  if (details.trip.userId && details.trip.userId !== userId) {
    throw data({ message: "This trip is private." }, { status: 403 });
  }

  // Auto-claim a guest-generated trip once its creator signs in, using the
  // cookie set at generation time — see trip-planner.tsx's action.
  if (userId && !details.trip.userId) {
    const cookie = request.headers.get("cookie") ?? "";
    const match = cookie.match(/(?:^|;\s*)pending_trip_id=([^;]+)/);
    if (match && match[1] === params.id) {
      await claimPendingTrip(userId, params.id);
      details = await getTripWithDetails(params.id);
    }
  }

  const isOwner = !!userId && details.trip.userId === userId;
  return { ...details, isOwner, isGuest: !userId, currentUserId: userId };
}

export async function action({ request, params }: Route.ActionArgs) {
  const session = await getSession(request);
  const userId = session?.user?.id ?? null;
  const form = await request.formData();
  const intent = String(form.get("intent") ?? "");

  try {
    switch (intent) {
      case "claim": {
        if (!userId) return data({ error: "Please sign in first." }, { status: 401 });
        await claimPendingTrip(userId, params.id);
        return { ok: true };
      }
      case "share": {
        if (!userId) return data({ error: "Please sign in first." }, { status: 401 });
        const slug = await createShareLink(params.id, userId);
        return { shareSlug: slug };
      }
      case "delete": {
        if (!userId) return data({ error: "Please sign in first." }, { status: 401 });
        await deleteTrip(params.id, userId);
        return new Response(null, { status: 302, headers: { Location: "/account/trips" } });
      }
      case "duplicate": {
        if (!userId) return data({ error: "Please sign in first." }, { status: 401 });
        const newId = await duplicateTrip(params.id, userId);
        return new Response(null, { status: 302, headers: { Location: `/trip-planner/trips/${newId}` } });
      }
      case "regenerate_all": {
        await regenerateTripPlan(params.id);
        return { ok: true };
      }
      case "regenerate_day": {
        const dayNumber = Number(form.get("dayNumber"));
        await regenerateSingleDay(params.id, dayNumber);
        return { ok: true };
      }
      case "chat": {
        const message = String(form.get("message") ?? "").trim();
        if (!message) return { error: "Message can't be empty." };
        const { reply } = await sendChatMessage(params.id, message);
        return { reply };
      }
      default:
        return data({ error: "Unknown action." }, { status: 400 });
    }
  } catch (err) {
    if (err instanceof TripPlannerError) {
      return data({ error: err.message }, { status: err.code === "forbidden" ? 403 : 400 });
    }
    return data({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}

export default function TripDetail({ loaderData }: Route.ComponentProps) {
  const { trip, days, budgetEntries, messages, isOwner, isGuest } = loaderData;
  const currency = useCurrency();
  const actionFetcher = useFetcher();
  const chatFetcher = useFetcher();
  const [chatInput, setChatInput] = useState("");
  const [chatLog, setChatLog] = useState(messages);
  const [shareUrl, setShareUrl] = useState<string | null>(null);

  const destinationsList = JSON.parse(trip.destinationsJson) as string[];
  const dayDestinations = days.map((d) => d.destination);

  function sendChat(text: string) {
    if (!text.trim()) return;
    setChatLog((prev) => [...prev, { id: crypto.randomUUID(), tripId: trip.id, role: "user" as const, content: text, createdAt: new Date() }]);
    chatFetcher.submit({ intent: "chat", message: text }, { method: "post" });
    setChatInput("");
  }

  if (chatFetcher.data && (chatFetcher.data as { reply?: string }).reply && chatFetcher.state === "idle") {
    const reply = (chatFetcher.data as { reply: string }).reply;
    if (chatLog[chatLog.length - 1]?.content !== reply) {
      setChatLog((prev) => [...prev, { id: crypto.randomUUID(), tripId: trip.id, role: "assistant" as const, content: reply, createdAt: new Date() }]);
    }
  }

  const totalBudget = trip.estimatedTotalBudgetCents ?? 0;
  const perPersonBudget = trip.adults + trip.children > 0 ? totalBudget / (trip.adults + trip.children) : totalBudget;
  const perDayBudget = trip.durationDays ? totalBudget / trip.durationDays : totalBudget;
  const maxCategoryAmount = Math.max(1, ...budgetEntries.map((b) => b.amountCents));

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      {trip.status === "generating" ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border bg-white py-20 text-center dark:bg-gray-900">
          <SparklesIcon className="h-8 w-8 animate-pulse text-orange-600" />
          <p className="font-medium">Tripshor AI is planning your trip…</p>
          <p className="text-sm text-gray-500">This usually takes a few seconds. Refresh if it's taking a while.</p>
        </div>
      ) : trip.status === "failed" ? (
        <div className="rounded-2xl border bg-white p-8 text-center dark:bg-gray-900">
          <p className="font-medium text-red-600">We couldn't generate this trip.</p>
          <p className="mt-1 text-sm text-gray-500">{trip.failureReason}</p>
          <div className="mt-4 flex justify-center gap-2">
            <actionFetcher.Form method="post">
              <input type="hidden" name="intent" value="regenerate_all" />
              <Button type="submit" disabled={actionFetcher.state !== "idle"}>
                Try again
              </Button>
            </actionFetcher.Form>
            {isOwner ? (
              <actionFetcher.Form
                method="post"
                onSubmit={(e) => {
                  if (!confirm("Delete this trip? This can't be undone.")) e.preventDefault();
                }}
              >
                <input type="hidden" name="intent" value="delete" />
                <Button type="submit" variant="outline" className="text-red-600 hover:bg-red-50">
                  Delete
                </Button>
              </actionFetcher.Form>
            ) : null}
          </div>
        </div>
      ) : (
        <>
          {isGuest ? (
            <div className="mb-6 rounded-xl border border-orange-200 bg-orange-50 p-4 text-sm text-orange-800 dark:border-orange-900 dark:bg-orange-950/30 dark:text-orange-300">
              This is a preview. <Link to="/signup" className="font-semibold underline">Sign in or create an account</Link> to save this trip permanently.
            </div>
          ) : null}

          {/* Overview */}
          <div className="rounded-2xl border bg-white p-6 shadow-sm sm:p-8 dark:bg-gray-900">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold">{trip.title}</h1>
                <p className="mt-1 text-sm text-gray-500">{destinationsList.join(", ") || "Nepal"}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {isOwner ? (
                  <actionFetcher.Form method="post">
                    <input type="hidden" name="intent" value="share" />
                    <Button
                      type="submit"
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        if (trip.shareSlug) {
                          e.preventDefault();
                          setShareUrl(`${window.location.origin}/trip-planner/share/${trip.shareSlug}`);
                        }
                      }}
                    >
                      <ShareIcon className="mr-1.5 h-4 w-4" /> Share
                    </Button>
                  </actionFetcher.Form>
                ) : null}
                {isOwner ? (
                  <actionFetcher.Form method="post">
                    <input type="hidden" name="intent" value="duplicate" />
                    <Button type="submit" variant="outline" size="sm">
                      <CopyIcon className="mr-1.5 h-4 w-4" /> Duplicate
                    </Button>
                  </actionFetcher.Form>
                ) : null}
                <actionFetcher.Form method="post">
                  <input type="hidden" name="intent" value="regenerate_all" />
                  <Button type="submit" variant="outline" size="sm" disabled={actionFetcher.state !== "idle"}>
                    <RefreshIcon className="mr-1.5 h-4 w-4" /> Regenerate
                  </Button>
                </actionFetcher.Form>
                {isOwner ? (
                  <actionFetcher.Form
                    method="post"
                    onSubmit={(e) => {
                      if (!confirm("Delete this trip? This can't be undone.")) e.preventDefault();
                    }}
                  >
                    <input type="hidden" name="intent" value="delete" />
                    <Button type="submit" variant="outline" size="sm" className="text-red-600 hover:bg-red-50">
                      <TrashIcon className="mr-1.5 h-4 w-4" /> Delete
                    </Button>
                  </actionFetcher.Form>
                ) : null}
              </div>
            </div>

            {(actionFetcher.data as { shareSlug?: string } | undefined)?.shareSlug && !shareUrl ? (
              <p className="mt-3 rounded-lg bg-gray-50 p-3 text-sm dark:bg-gray-800">
                Share link:{" "}
                <code className="font-mono">
                  {typeof window !== "undefined" ? `${window.location.origin}/trip-planner/share/${(actionFetcher.data as { shareSlug: string }).shareSlug}` : ""}
                </code>
              </p>
            ) : null}
            {shareUrl ? (
              <p className="mt-3 rounded-lg bg-gray-50 p-3 text-sm dark:bg-gray-800">
                Share link: <code className="font-mono">{shareUrl}</code>
              </p>
            ) : null}

            <div className="mt-6 grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
              <Stat label="Duration" value={`${trip.durationDays ?? days.length} days`} />
              <Stat label="Travelers" value={`${trip.adults + trip.children} (${trip.travelerType})`} />
              <Stat label="Travel style" value={trip.travelStyle ?? "—"} />
              <Stat label="Est. total budget" value={formatPrice(totalBudget, currency)} />
            </div>
          </div>

          <Tabs defaultValue="itinerary" className="mt-8">
            <TabsList>
              <TabsTrigger value="itinerary">Itinerary</TabsTrigger>
              <TabsTrigger value="map">
                <MapIcon className="mr-1.5 h-4 w-4" /> Map
              </TabsTrigger>
              <TabsTrigger value="budget">Budget</TabsTrigger>
              <TabsTrigger value="chat">Ask Tripshor AI</TabsTrigger>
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
                        <ActivityBlock label="Morning" items={day.morningActivities} />
                        <ActivityBlock label="Afternoon" items={day.afternoonActivities} />
                        <ActivityBlock label="Evening" items={day.eveningActivities} />
                      </div>
                      <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                        {day.recommendedTransport ? <p><strong>Transport:</strong> {day.recommendedTransport}</p> : null}
                        {day.travelDistanceKm ? <p><strong>Distance:</strong> {day.travelDistanceKm} km</p> : null}
                        {day.estimatedTravelMinutes ? <p><strong>Travel time:</strong> ~{day.estimatedTravelMinutes} min</p> : null}
                        {day.accommodationRecommendation ? <p><strong>Stay:</strong> {day.accommodationRecommendation}</p> : null}
                        <p><strong>Est. daily budget:</strong> {formatPrice(day.dailyBudgetCents, currency)}</p>
                        {day.travelTips ? <p className="sm:col-span-2"><strong>Tip:</strong> {day.travelTips}</p> : null}
                      </div>

                      {day.recommendations.length > 0 ? (
                        <div className="mt-4">
                          <p className="mb-2 text-xs font-semibold tracking-wide text-gray-500 uppercase">
                            Real Tripshor listings for this day
                          </p>
                          <div className="flex flex-wrap gap-3">
                            {day.recommendations.map((rec) => (
                              <Link
                                key={rec.id}
                                to={rec.href}
                                className="flex w-56 items-center gap-3 rounded-xl border p-3 transition-shadow hover:shadow-md"
                              >
                                {rec.imageUrl ? (
                                  <img src={rec.imageUrl} alt={rec.title} className="h-12 w-12 rounded-lg object-cover" loading="lazy" />
                                ) : (
                                  <div className="h-12 w-12 shrink-0 rounded-lg bg-gray-100 dark:bg-gray-800" />
                                )}
                                <div className="min-w-0">
                                  <p className="truncate text-xs font-medium">{rec.title}</p>
                                  <p className="text-xs text-gray-500 capitalize">
                                    {rec.category}
                                    {rec.priceCents ? ` · ${formatPrice(rec.priceCents, currency)}` : ""}
                                  </p>
                                </div>
                              </Link>
                            ))}
                          </div>
                        </div>
                      ) : null}

                      <actionFetcher.Form method="post" className="mt-4">
                        <input type="hidden" name="intent" value="regenerate_day" />
                        <input type="hidden" name="dayNumber" value={day.dayNumber} />
                        <Button type="submit" variant="ghost" size="sm" disabled={actionFetcher.state !== "idle"}>
                          <RefreshIcon className="mr-1.5 h-3.5 w-3.5" /> Regenerate this day
                        </Button>
                      </actionFetcher.Form>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </TabsContent>

            <TabsContent value="map" className="mt-6">
              <TripRouteMap destinations={dayDestinations} />
            </TabsContent>

            <TabsContent value="budget" className="mt-6 rounded-2xl border bg-white p-6 dark:bg-gray-900">
              <div className="mb-6 grid grid-cols-3 gap-4 text-sm">
                <Stat label="Total" value={formatPrice(totalBudget, currency)} />
                <Stat label="Per person" value={formatPrice(perPersonBudget, currency)} />
                <Stat label="Per day" value={formatPrice(perDayBudget, currency)} />
              </div>
              <div className="space-y-3">
                {budgetEntries.map((entry) => (
                  <div key={entry.id}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="capitalize">{entry.label}</span>
                      <span className="font-medium">
                        {formatPrice(entry.amountCents, currency)}
                        {entry.isEstimate ? <span className="ml-1 text-xs text-gray-400">(estimate)</span> : null}
                      </span>
                    </div>
                    <div className="mt-1 h-2 rounded-full bg-gray-100 dark:bg-gray-800">
                      <div
                        className="h-2 rounded-full bg-orange-500"
                        style={{ width: `${Math.max(4, (entry.amountCents / maxCategoryAmount) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="chat" className="mt-6 rounded-2xl border bg-white p-6 dark:bg-gray-900">
              <div className="flex max-h-96 flex-col gap-3 overflow-y-auto">
                {chatLog.length === 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {SUGGESTED_CHAT_QUESTIONS.map((q) => (
                      <button
                        key={q}
                        onClick={() => sendChat(q)}
                        className="rounded-full border px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                ) : null}
                {chatLog.map((m) => (
                  <div
                    key={m.id}
                    className={
                      m.role === "user"
                        ? "ml-auto max-w-[80%] rounded-2xl rounded-br-sm bg-orange-600 px-4 py-2 text-sm text-white"
                        : "mr-auto max-w-[80%] rounded-2xl rounded-bl-sm bg-gray-100 px-4 py-2 text-sm dark:bg-gray-800"
                    }
                  >
                    {m.content}
                  </div>
                ))}
                {chatFetcher.state !== "idle" ? (
                  <div className="mr-auto max-w-[80%] rounded-2xl rounded-bl-sm bg-gray-100 px-4 py-2 text-sm text-gray-400 dark:bg-gray-800">
                    Tripshor AI is typing…
                  </div>
                ) : null}
              </div>
              <form
                className="mt-4 flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  sendChat(chatInput);
                }}
              >
                <Textarea
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ask Tripshor AI to tweak this trip…"
                  className="min-h-10 flex-1"
                  rows={1}
                />
                <Button type="submit" disabled={chatFetcher.state !== "idle" || !chatInput.trim()}>
                  Send
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-gray-500">{label}</p>
      <p className="font-semibold">{value}</p>
    </div>
  );
}

function ActivityBlock({ label, items }: { label: string; items: string[] }) {
  return (
    <div>
      <p className="mb-1 text-xs font-semibold tracking-wide text-gray-500 uppercase">{label}</p>
      <ul className="list-inside list-disc space-y-1 text-sm">
        {items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
