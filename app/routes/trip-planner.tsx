import { useState } from "react";
import { useFetcher } from "react-router";
import type { Route } from "./+types/trip-planner";
import { getSession } from "~/lib/session.server";
import { generateTripPlan, TripPlannerError, type WizardInput } from "~/lib/trip-planner.server";
import {
  SUGGESTED_DESTINATIONS,
  TRAVELER_TYPE_OPTIONS,
  BUDGET_TIER_OPTIONS,
  INTEREST_OPTIONS,
  TRANSPORT_OPTIONS,
  ACCOMMODATION_OPTIONS,
  WIZARD_DEFAULT_CURRENCY,
} from "~/lib/trip-planner-constants";
import { CURRENCIES, type CurrencyCode } from "~/lib/currency";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "~/components/ui/select";
import { cn } from "~/lib/utils";
import { buildMeta } from "~/lib/seo";
import {
  CompassIcon,
  MountainIcon,
  MapIcon,
  SparklesIcon,
  MessageSquareIcon,
  CheckCircleIcon,
} from "~/components/icons";

export function meta({}: Route.MetaArgs) {
  return buildMeta({
    title: "AI Trip Planner | Plan Your Perfect Nepal Trip – Tripshor",
    description:
      "Plan your perfect Nepal adventure with Tripshor AI. Generate personalized itineraries, calculate budgets, discover destinations, and explore travel services.",
    path: "/trip-planner",
  });
}

export async function loader({ request }: Route.LoaderArgs) {
  const session = await getSession(request);
  return { user: session?.user ?? null };
}

const STEP_COUNT = 8;

type FormState = {
  destinations: string[];
  undecidedDestination: boolean;
  departureCity: string;
  startDate: string;
  endDate: string;
  flexibleDates: boolean;
  durationDays: number;
  adults: number;
  children: number;
  travelerType: WizardInput["travelerType"];
  budgetTier: WizardInput["budgetTier"];
  budgetAmount: string;
  budgetCurrency: CurrencyCode;
  budgetScope: WizardInput["budgetScope"];
  interests: string[];
  transportPreference: string;
  accommodationPreference: string;
  dietary: string;
  paceLevel: string;
  specialRequirements: string;
  placesToAvoid: string;
  extraInstructions: string;
};

const INITIAL_STATE: FormState = {
  destinations: [],
  undecidedDestination: false,
  departureCity: "",
  startDate: "",
  endDate: "",
  flexibleDates: false,
  durationDays: 5,
  adults: 2,
  children: 0,
  travelerType: "friends",
  budgetTier: "standard",
  budgetAmount: "",
  budgetCurrency: WIZARD_DEFAULT_CURRENCY as CurrencyCode,
  budgetScope: "total",
  interests: [],
  transportPreference: "",
  accommodationPreference: "",
  dietary: "",
  paceLevel: "",
  specialRequirements: "",
  placesToAvoid: "",
  extraInstructions: "",
};

function toWizardInput(s: FormState): Omit<WizardInput, "additionalPreferences"> & {
  additionalPreferences: WizardInput["additionalPreferences"];
} {
  return {
    destinations: s.destinations,
    undecidedDestination: s.undecidedDestination,
    departureCity: s.departureCity || null,
    startDate: s.flexibleDates ? null : s.startDate || null,
    endDate: s.flexibleDates ? null : s.endDate || null,
    flexibleDates: s.flexibleDates,
    durationDays: s.flexibleDates ? s.durationDays : null,
    adults: s.adults,
    children: s.children,
    travelerType: s.travelerType,
    budgetTier: s.budgetTier,
    budgetAmount: s.budgetAmount ? Number(s.budgetAmount) : null,
    budgetCurrency: s.budgetCurrency,
    budgetScope: s.budgetScope,
    interests: s.interests,
    transportPreference: s.transportPreference || null,
    accommodationPreference: s.accommodationPreference || null,
    additionalPreferences: {
      dietary: s.dietary || undefined,
      paceLevel: s.paceLevel || undefined,
      specialRequirements: s.specialRequirements || undefined,
      placesToAvoid: s.placesToAvoid || undefined,
      extraInstructions: s.extraInstructions || undefined,
    },
  };
}

function surpriseInput(): WizardInput {
  const destination = SUGGESTED_DESTINATIONS[Math.floor(Math.random() * SUGGESTED_DESTINATIONS.length)];
  const interests = [...INTEREST_OPTIONS].sort(() => Math.random() - 0.5).slice(0, 3);
  return {
    destinations: [destination],
    undecidedDestination: false,
    departureCity: "Kathmandu",
    startDate: null,
    endDate: null,
    flexibleDates: true,
    durationDays: 5,
    adults: 2,
    children: 0,
    travelerType: "friends",
    budgetTier: "standard",
    budgetAmount: null,
    budgetCurrency: "NPR",
    budgetScope: "total",
    interests,
    transportPreference: "AI recommended",
    accommodationPreference: "No preference",
    additionalPreferences: null,
  };
}

export async function action({ request }: Route.ActionArgs) {
  const session = await getSession(request);
  const userId = session?.user?.id ?? null;
  const body = (await request.json()) as { intent: string; state?: FormState; quickPrompt?: string };

  let input: WizardInput;
  if (body.intent === "surprise") {
    input = surpriseInput();
  } else if (body.intent === "quick") {
    input = {
      destinations: [],
      undecidedDestination: true,
      departureCity: null,
      startDate: null,
      endDate: null,
      flexibleDates: true,
      durationDays: 5,
      adults: 1,
      children: 0,
      travelerType: "solo",
      budgetTier: "standard",
      budgetAmount: null,
      budgetCurrency: "NPR",
      budgetScope: "total",
      interests: [],
      transportPreference: null,
      accommodationPreference: null,
      additionalPreferences: { extraInstructions: body.quickPrompt ?? "" },
    };
  } else if (body.intent === "generate" && body.state) {
    input = toWizardInput(body.state);
  } else {
    return { error: "Invalid request." };
  }

  try {
    const { tripId } = await generateTripPlan(input, { userId });
    return new Response(null, {
      status: 302,
      headers: {
        Location: `/trip-planner/trips/${tripId}`,
        ...(userId ? {} : { "Set-Cookie": `pending_trip_id=${tripId}; Path=/; Max-Age=2592000; SameSite=Lax` }),
      },
    });
  } catch (err) {
    if (err instanceof TripPlannerError && err.code === "ai_not_configured") {
      return { error: "AI trip generation isn't set up yet — please check back soon." };
    }
    return { error: "Something went wrong generating your trip. Please try again." };
  }
}

export default function TripPlanner({ loaderData }: Route.ComponentProps) {
  const fetcher = useFetcher();
  const [mode, setMode] = useState<"hero" | "wizard" | "quick">("hero");
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<FormState>(INITIAL_STATE);
  const [quickPrompt, setQuickPrompt] = useState("");

  const busy = fetcher.state !== "idle";
  const error = (fetcher.data as { error?: string } | undefined)?.error;

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function toggleInArray(key: "destinations" | "interests", value: string) {
    setForm((prev) => {
      const list = prev[key];
      return {
        ...prev,
        [key]: list.includes(value) ? list.filter((v) => v !== value) : [...list, value],
      };
    });
  }

  function submitGenerate() {
    fetcher.submit(JSON.stringify({ intent: "generate", state: form }), {
      method: "post",
      encType: "application/json",
    });
  }

  function submitSurprise() {
    fetcher.submit(JSON.stringify({ intent: "surprise" }), { method: "post", encType: "application/json" });
  }

  function submitQuick() {
    fetcher.submit(JSON.stringify({ intent: "quick", quickPrompt }), {
      method: "post",
      encType: "application/json",
    });
  }

  const canAdvance =
    step !== 1 || form.undecidedDestination || form.destinations.length > 0;

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-orange-700 via-orange-600 to-amber-600 text-white">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1544735716-392fe2489ffa?q=80&w=1800&auto=format&fit=crop')] bg-cover bg-center opacity-25" />
        <div className="relative mx-auto max-w-4xl px-4 py-20 text-center sm:py-28">
          <p className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide uppercase backdrop-blur-sm">
            <SparklesIcon className="h-3.5 w-3.5" /> Tripshor AI
          </p>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Your Journey, Planned by AI.</h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-orange-50 sm:text-lg">
            Tell us what kind of adventure you're dreaming of. Tripshor AI will create a personalized travel
            plan with destinations, activities, routes, budgets, and trusted local services.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button
              size="lg"
              className="bg-white text-orange-700 hover:bg-orange-50"
              onClick={() => {
                setMode("wizard");
                setStep(1);
              }}
            >
              Start Planning
            </Button>
            <Button size="lg" variant="outline" className="border-white/60 bg-transparent text-white hover:bg-white/10" asChild>
              <a href="/search">Explore Destinations</a>
            </Button>
          </div>
        </div>
      </section>

      {/* Three planning options */}
      {mode === "hero" ? (
        <section className="mx-auto max-w-5xl px-4 py-12">
          <div className="grid gap-4 sm:grid-cols-3">
            <button
              onClick={() => setMode("quick")}
              className="group rounded-2xl border bg-white p-6 text-left shadow-sm transition-shadow hover:shadow-lg dark:bg-gray-900"
            >
              <MessageSquareIcon className="h-8 w-8 text-orange-600" />
              <p className="mt-4 font-semibold">Plan with AI Chat</p>
              <p className="mt-1 text-sm text-gray-500">
                Describe your dream trip in your own words and let Tripshor AI build it.
              </p>
            </button>
            <button
              onClick={() => {
                setMode("wizard");
                setStep(1);
              }}
              className="group rounded-2xl border bg-white p-6 text-left shadow-sm transition-shadow hover:shadow-lg dark:bg-gray-900"
            >
              <CompassIcon className="h-8 w-8 text-orange-600" />
              <p className="mt-4 font-semibold">Create a Custom Trip</p>
              <p className="mt-1 text-sm text-gray-500">
                Step through destinations, dates, budget and interests for full control.
              </p>
            </button>
            <button
              onClick={submitSurprise}
              disabled={busy}
              className="group rounded-2xl border bg-white p-6 text-left shadow-sm transition-shadow hover:shadow-lg disabled:opacity-60 dark:bg-gray-900"
            >
              <MountainIcon className="h-8 w-8 text-orange-600" />
              <p className="mt-4 font-semibold">{busy ? "Dreaming one up…" : "Surprise Me"}</p>
              <p className="mt-1 text-sm text-gray-500">
                Not sure where to start? Get an AI-picked Nepal adventure instantly.
              </p>
            </button>
          </div>
          {error ? <p className="mt-4 text-center text-sm text-red-600">{error}</p> : null}
        </section>
      ) : null}

      {mode === "quick" ? (
        <section className="mx-auto max-w-2xl px-4 py-12">
          <div className="rounded-2xl border bg-white p-6 shadow-sm dark:bg-gray-900">
            <Label htmlFor="quick-prompt">Describe your dream trip</Label>
            <Textarea
              id="quick-prompt"
              className="mt-2 min-h-32"
              placeholder="e.g. I'm in Kathmandu, I have NPR 30,000, six days, and want an adventure trip with my friends."
              value={quickPrompt}
              onChange={(e) => setQuickPrompt(e.target.value)}
            />
            {error ? <p className="mt-2 text-sm text-red-600">{error}</p> : null}
            <div className="mt-4 flex justify-between">
              <Button variant="ghost" onClick={() => setMode("hero")}>
                Back
              </Button>
              <Button onClick={submitQuick} disabled={busy || !quickPrompt.trim()}>
                {busy ? "Planning your trip…" : "Generate My AI Trip"}
              </Button>
            </div>
          </div>
        </section>
      ) : null}

      {mode === "wizard" ? (
        <section className="mx-auto max-w-3xl px-4 py-12">
          {/* Progress indicator */}
          <div className="mb-8 flex items-center gap-1.5">
            {Array.from({ length: STEP_COUNT }, (_, i) => i + 1).map((n) => (
              <div
                key={n}
                className={cn(
                  "h-1.5 flex-1 rounded-full transition-colors",
                  n <= step ? "bg-orange-600" : "bg-gray-200 dark:bg-gray-800",
                )}
              />
            ))}
          </div>
          <p className="mb-4 text-xs font-medium text-gray-500">
            Step {step} of {STEP_COUNT}
          </p>

          <div className="rounded-2xl border bg-white p-6 shadow-sm sm:p-8 dark:bg-gray-900">
            {step === 1 ? (
              <div>
                <h2 className="text-xl font-semibold">Where would you like to go?</h2>
                <p className="mt-1 text-sm text-gray-500">Select one or more destinations, or let AI decide.</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {SUGGESTED_DESTINATIONS.map((d) => {
                    const active = form.destinations.includes(d);
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => toggleInArray("destinations", d)}
                        className={cn(
                          "rounded-full border px-3.5 py-2 text-sm font-medium transition-colors",
                          active
                            ? "border-orange-600 bg-orange-50 text-orange-700 dark:bg-orange-950/40 dark:text-orange-400"
                            : "text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800",
                        )}
                      >
                        {d}
                      </button>
                    );
                  })}
                </div>
                <label className="mt-5 flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={form.undecidedDestination}
                    onChange={(e) => update("undecidedDestination", e.target.checked)}
                  />
                  I haven't decided yet — let AI suggest destinations
                </label>
              </div>
            ) : null}

            {step === 2 ? (
              <div className="space-y-4">
                <h2 className="text-xl font-semibold">Departure information</h2>
                <div>
                  <Label htmlFor="departureCity">Departure city</Label>
                  <Input
                    id="departureCity"
                    value={form.departureCity}
                    onChange={(e) => update("departureCity", e.target.value)}
                    placeholder="e.g. Kathmandu"
                    className="mt-1"
                  />
                </div>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={form.flexibleDates}
                    onChange={(e) => update("flexibleDates", e.target.checked)}
                  />
                  My dates are flexible
                </label>
                {form.flexibleDates ? (
                  <div>
                    <Label htmlFor="durationDays">How many days?</Label>
                    <Input
                      id="durationDays"
                      type="number"
                      min={1}
                      max={30}
                      value={form.durationDays}
                      onChange={(e) => update("durationDays", Number(e.target.value))}
                      className="mt-1 w-32"
                    />
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="startDate">Trip start date</Label>
                      <Input
                        id="startDate"
                        type="date"
                        value={form.startDate}
                        onChange={(e) => update("startDate", e.target.value)}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="endDate">Trip end date</Label>
                      <Input
                        id="endDate"
                        type="date"
                        value={form.endDate}
                        onChange={(e) => update("endDate", e.target.value)}
                        className="mt-1"
                      />
                    </div>
                  </div>
                )}
              </div>
            ) : null}

            {step === 3 ? (
              <div className="space-y-4">
                <h2 className="text-xl font-semibold">Who's traveling?</h2>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="adults">Adults</Label>
                    <Input
                      id="adults"
                      type="number"
                      min={1}
                      value={form.adults}
                      onChange={(e) => update("adults", Number(e.target.value))}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="children">Children</Label>
                    <Input
                      id="children"
                      type="number"
                      min={0}
                      value={form.children}
                      onChange={(e) => update("children", Number(e.target.value))}
                      className="mt-1"
                    />
                  </div>
                </div>
                <div>
                  <Label>Traveling as</Label>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {TRAVELER_TYPE_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => update("travelerType", opt.value)}
                        className={cn(
                          "rounded-full border px-3.5 py-2 text-sm font-medium",
                          form.travelerType === opt.value
                            ? "border-orange-600 bg-orange-50 text-orange-700 dark:bg-orange-950/40 dark:text-orange-400"
                            : "text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800",
                        )}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : null}

            {step === 4 ? (
              <div className="space-y-4">
                <h2 className="text-xl font-semibold">What's your estimated budget?</h2>
                <div className="flex flex-wrap gap-2">
                  {BUDGET_TIER_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => update("budgetTier", opt.value)}
                      className={cn(
                        "rounded-full border px-3.5 py-2 text-sm font-medium",
                        form.budgetTier === opt.value
                          ? "border-orange-600 bg-orange-50 text-orange-700 dark:bg-orange-950/40 dark:text-orange-400"
                          : "text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800",
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-[1fr_auto] gap-3">
                  <div>
                    <Label htmlFor="budgetAmount">Amount</Label>
                    <Input
                      id="budgetAmount"
                      type="number"
                      min={0}
                      value={form.budgetAmount}
                      onChange={(e) => update("budgetAmount", e.target.value)}
                      placeholder="e.g. 30000"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="budgetCurrency">Currency</Label>
                    <Select value={form.budgetCurrency} onValueChange={(v) => update("budgetCurrency", v as CurrencyCode)}>
                      <SelectTrigger id="budgetCurrency" className="mt-1 w-28">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CURRENCIES.map((c) => (
                          <SelectItem key={c.code} value={c.code}>
                            {c.code}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label>This budget is for</Label>
                  <div className="mt-2 flex gap-2">
                    {(["total", "per_person"] as const).map((scope) => (
                      <button
                        key={scope}
                        type="button"
                        onClick={() => update("budgetScope", scope)}
                        className={cn(
                          "rounded-full border px-3.5 py-2 text-sm font-medium",
                          form.budgetScope === scope
                            ? "border-orange-600 bg-orange-50 text-orange-700 dark:bg-orange-950/40 dark:text-orange-400"
                            : "text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800",
                        )}
                      >
                        {scope === "total" ? "The whole group" : "Per person"}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : null}

            {step === 5 ? (
              <div>
                <h2 className="text-xl font-semibold">Travel interests</h2>
                <p className="mt-1 text-sm text-gray-500">Pick as many as you like.</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {INTEREST_OPTIONS.map((i) => {
                    const active = form.interests.includes(i);
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => toggleInArray("interests", i)}
                        className={cn(
                          "rounded-full border px-3.5 py-2 text-sm font-medium",
                          active
                            ? "border-orange-600 bg-orange-50 text-orange-700 dark:bg-orange-950/40 dark:text-orange-400"
                            : "text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800",
                        )}
                      >
                        {i}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {step === 6 ? (
              <div>
                <h2 className="text-xl font-semibold">Transportation</h2>
                <p className="mt-1 text-sm text-gray-500">
                  We'll connect your plan to real Tripshor transport listings where available.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {TRANSPORT_OPTIONS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => update("transportPreference", t)}
                      className={cn(
                        "rounded-full border px-3.5 py-2 text-sm font-medium",
                        form.transportPreference === t
                          ? "border-orange-600 bg-orange-50 text-orange-700 dark:bg-orange-950/40 dark:text-orange-400"
                          : "text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800",
                      )}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {step === 7 ? (
              <div>
                <h2 className="text-xl font-semibold">Accommodation</h2>
                <p className="mt-1 text-sm text-gray-500">
                  We'll connect your plan to real Tripshor hotel listings where available.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {ACCOMMODATION_OPTIONS.map((a) => (
                    <button
                      key={a}
                      type="button"
                      onClick={() => update("accommodationPreference", a)}
                      className={cn(
                        "rounded-full border px-3.5 py-2 text-sm font-medium",
                        form.accommodationPreference === a
                          ? "border-orange-600 bg-orange-50 text-orange-700 dark:bg-orange-950/40 dark:text-orange-400"
                          : "text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800",
                      )}
                    >
                      {a}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {step === 8 ? (
              <div className="space-y-4">
                <h2 className="text-xl font-semibold">Additional preferences</h2>
                <p className="mt-1 text-sm text-gray-500">Optional — tell us anything else that matters.</p>
                <div>
                  <Label htmlFor="dietary">Dietary preferences</Label>
                  <Input id="dietary" value={form.dietary} onChange={(e) => update("dietary", e.target.value)} className="mt-1" />
                </div>
                <div>
                  <Label htmlFor="paceLevel">Preferred pace / activity level</Label>
                  <Input id="paceLevel" value={form.paceLevel} onChange={(e) => update("paceLevel", e.target.value)} className="mt-1" placeholder="e.g. relaxed, moderate, intense" />
                </div>
                <div>
                  <Label htmlFor="specialRequirements">Special requirements</Label>
                  <Textarea id="specialRequirements" value={form.specialRequirements} onChange={(e) => update("specialRequirements", e.target.value)} className="mt-1" />
                </div>
                <div>
                  <Label htmlFor="placesToAvoid">Places to avoid</Label>
                  <Input id="placesToAvoid" value={form.placesToAvoid} onChange={(e) => update("placesToAvoid", e.target.value)} className="mt-1" />
                </div>
                <div>
                  <Label htmlFor="extraInstructions">Additional instructions</Label>
                  <Textarea id="extraInstructions" value={form.extraInstructions} onChange={(e) => update("extraInstructions", e.target.value)} className="mt-1" />
                </div>
              </div>
            ) : null}

            {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}

            <div className="mt-8 flex justify-between">
              <Button
                type="button"
                variant="ghost"
                onClick={() => (step === 1 ? setMode("hero") : setStep((s) => s - 1))}
              >
                Back
              </Button>
              {step < STEP_COUNT ? (
                <Button type="button" disabled={!canAdvance} onClick={() => setStep((s) => s + 1)}>
                  Next
                </Button>
              ) : (
                <Button type="button" onClick={submitGenerate} disabled={busy}>
                  {busy ? (
                    <span className="flex items-center gap-2">
                      <MapIcon className="h-4 w-4 animate-pulse" /> Planning your trip…
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <CheckCircleIcon className="h-4 w-4" /> Generate My AI Trip
                    </span>
                  )}
                </Button>
              )}
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
