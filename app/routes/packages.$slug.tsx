import { Form, Link, data, redirect } from "react-router";
import type { Route } from "./+types/packages.$slug";
import { getPackageBySlug } from "~/lib/packages.server";
import { listReviewsForPackage, getReviewableBooking, createReview } from "~/lib/reviews.server";
import { formatPrice } from "~/components/package-card";
import { Badge } from "~/components/ui/badge";
import { Card, CardContent } from "~/components/ui/card";
import { Button } from "~/components/ui/button";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";
import { getDb } from "~/db/client";
import { bookings } from "~/db/schema";
import { getSession } from "~/lib/session.server";
import {
  StarIcon,
  MapPinIcon,
  ClockIcon,
  ShieldCheckIcon,
  CalendarCheckIcon,
  HeadsetIcon,
} from "~/components/icons";

export function meta({ loaderData }: Route.MetaArgs) {
  return [
    { title: loaderData ? `${loaderData.package.title} — Tripshor` : "Tripshor" },
  ];
}

function splitLines(text: string | null) {
  return (text ?? "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
}

function parseJsonArray<T>(json: string | null): T[] {
  if (!json) return [];
  try {
    const parsed = JSON.parse(json);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function loader({ request, params }: Route.LoaderArgs) {
  const result = await getPackageBySlug(params.slug);
  if (!result) {
    throw new Response("Not found", { status: 404 });
  }
  const session = await getSession(request);
  const [reviews, reviewableBooking] = await Promise.all([
    listReviewsForPackage(result.package.id),
    session?.user
      ? getReviewableBooking(session.user.id, result.package.id)
      : Promise.resolve(null),
  ]);
  return { ...result, user: session?.user ?? null, reviews, reviewableBooking };
}

export async function action({ request, params }: Route.ActionArgs) {
  const session = await getSession(request);
  if (!session?.user) {
    return redirect(`/login?next=/packages/${params.slug}`);
  }

  const form = await request.formData();
  const intent = String(form.get("intent") ?? "book");

  const result = await getPackageBySlug(params.slug);
  if (!result) throw new Response("Not found", { status: 404 });

  if (intent === "review") {
    const rating = Number(form.get("rating") ?? 0);
    const title = String(form.get("title") ?? "").trim();
    const body = String(form.get("body") ?? "").trim();

    const bookingToReview = await getReviewableBooking(session.user.id, result.package.id);
    if (!bookingToReview || rating < 1 || rating > 5) {
      return data({ error: "You can only review a package after a completed booking." }, { status: 400 });
    }

    await createReview({
      packageId: result.package.id,
      bookingId: bookingToReview.id,
      userId: session.user.id,
      rating,
      title: title || undefined,
      body: body || undefined,
    });

    return data({ reviewSuccess: true });
  }

  const optionId = String(form.get("optionId") ?? "");
  const travelDate = String(form.get("travelDate") ?? "");
  const pax = Number(form.get("pax") ?? 1);
  const customerName = String(form.get("customerName") ?? "");
  const customerEmail = String(form.get("customerEmail") ?? "");

  const option = result.options.find((o) => o.id === optionId);
  if (!option || !customerName || !customerEmail || !travelDate) {
    return data({ error: "Please fill in all fields." }, { status: 400 });
  }

  const db = getDb();
  const id = crypto.randomUUID();
  const voucherCode = `TS-${id.slice(0, 8).toUpperCase()}`;

  await db.insert(bookings).values({
    id,
    voucherCode,
    userId: session.user.id,
    packageId: result.package.id,
    packageOptionId: option.id,
    travelDate,
    pax,
    totalCents: option.priceCents * pax,
    currency: option.currency,
    status: "pending",
    customerName,
    customerEmail,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  return redirect(`/bookings/${voucherCode}`);
}

const TRUST_POINTS = [
  { icon: ShieldCheckIcon, text: "Verified local operator" },
  { icon: CalendarCheckIcon, text: "Free cancellation available" },
  { icon: HeadsetIcon, text: "7-day local support" },
];

const SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "highlights", label: "Highlights" },
  { id: "itinerary", label: "Detailed Itinerary" },
  { id: "cost-includes", label: "Cost Includes" },
  { id: "cost-excludes", label: "Cost Excludes" },
  { id: "faqs", label: "FAQs" },
  { id: "extra-services", label: "Extra Services" },
  { id: "reviews", label: "Reviews" },
] as const;

type OverviewFact = { label: string; value: string };
type Faq = { question: string; answer: string };
type ExtraService = { name: string; price?: string; suffix?: string };

export default function PackageDetail({ loaderData, actionData }: Route.ComponentProps) {
  const { package: pkg, vendor, options, user, reviews, reviewableBooking, gallery } = loaderData;
  const result = actionData as
    | { error?: string; reviewSuccess?: boolean }
    | undefined;
  const hasRating = pkg.ratingCount > 0;

  const highlights = splitLines(pkg.highlights);
  const itinerary = splitLines(pkg.itinerary);
  const costIncludes = splitLines(pkg.costIncludes);
  const costExcludes = splitLines(pkg.costExcludes);
  const overviewFacts = parseJsonArray<OverviewFact>(pkg.overviewFacts);
  const faqs = parseJsonArray<Faq>(pkg.faqs);
  const extraServices = parseJsonArray<ExtraService>(pkg.extraServices);

  const visibleSections = SECTIONS.filter((s) => {
    if (s.id === "overview" || s.id === "reviews") return true;
    if (s.id === "highlights") return highlights.length > 0;
    if (s.id === "itinerary") return itinerary.length > 0;
    if (s.id === "cost-includes") return costIncludes.length > 0;
    if (s.id === "cost-excludes") return costExcludes.length > 0;
    if (s.id === "faqs") return faqs.length > 0;
    if (s.id === "extra-services") return extraServices.length > 0;
    return false;
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <nav className="mb-3 flex items-center gap-1.5 text-xs text-gray-500">
        <Link to="/" className="hover:underline">
          Home
        </Link>
        <span>/</span>
        <Link
          to={`/search?destination=${encodeURIComponent(pkg.destination)}`}
          className="hover:underline"
        >
          {pkg.destination}
        </Link>
        <span>/</span>
        <span className="truncate text-gray-700 dark:text-gray-300">
          {pkg.title}
        </span>
      </nav>

      <h1 className="text-2xl font-bold leading-tight sm:text-3xl">
        {pkg.title}
      </h1>

      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-600 dark:text-gray-400">
        {hasRating ? (
          <span className="flex items-center gap-1 font-medium text-gray-900 dark:text-gray-100">
            <StarIcon className="h-4 w-4 fill-orange-500 text-orange-500" />
            {(pkg.ratingAvg / 100).toFixed(1)}
            <span className="font-normal text-gray-500">
              ({pkg.ratingCount} reviews)
            </span>
          </span>
        ) : null}
        <span className="flex items-center gap-1">
          <MapPinIcon className="h-4 w-4" />
          {pkg.destination}
        </span>
        {pkg.durationMinutes ? (
          <span className="flex items-center gap-1">
            <ClockIcon className="h-4 w-4" />
            {Math.round(pkg.durationMinutes / 60)} hour(s)
          </span>
        ) : null}
        {vendor ? <span>Operated by {vendor.businessName}</span> : null}
      </div>

      {pkg.coverImageKey ? (
        <img
          src={pkg.coverImageKey}
          alt={pkg.title}
          className="mt-4 aspect-[16/9] w-full rounded-xl object-cover sm:aspect-[21/9]"
        />
      ) : null}

      {gallery.length > 0 ? (
        <div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-6">
          {gallery.map((img) => (
            <img
              key={img.id}
              src={img.objectKey}
              alt={img.alt ?? pkg.title}
              className="aspect-square w-full rounded-md object-cover"
            />
          ))}
        </div>
      ) : null}

      <div className="mt-6 flex gap-5 overflow-x-auto border-b text-sm">
        {visibleSections.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            className="whitespace-nowrap border-b-2 border-transparent py-2.5 font-medium text-gray-500 hover:text-orange-600 hover:border-orange-300"
          >
            {s.label}
          </a>
        ))}
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-3">
        <div className="space-y-10 lg:col-span-2">
          <div id="overview" className="space-y-4 scroll-mt-20">
            {pkg.summary ? (
              <p className="text-base leading-relaxed text-gray-800 dark:text-gray-200">
                {pkg.summary}
              </p>
            ) : null}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {TRUST_POINTS.map((t) => (
                <div
                  key={t.text}
                  className="flex items-center gap-2 rounded-lg border bg-gray-50 px-3 py-2.5 text-sm dark:bg-gray-900/40"
                >
                  <t.icon className="h-4 w-4 flex-shrink-0 text-orange-600" />
                  <span>{t.text}</span>
                </div>
              ))}
            </div>

            {pkg.description ? (
              <p className="whitespace-pre-line text-sm leading-relaxed text-gray-700 dark:text-gray-300">
                {pkg.description}
              </p>
            ) : null}

            {overviewFacts.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {overviewFacts.map((f, i) => (
                  <div key={i} className="rounded-lg border px-3 py-2">
                    <p className="text-xs text-gray-500">{f.label}</p>
                    <p className="text-sm font-medium">{f.value}</p>
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          {highlights.length > 0 ? (
            <div id="highlights" className="space-y-2 border-t pt-6 scroll-mt-20">
              <h2 className="text-lg font-semibold">Highlights</h2>
              <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed text-gray-700 dark:text-gray-300">
                {highlights.map((h, i) => (
                  <li key={i}>{h}</li>
                ))}
              </ul>
            </div>
          ) : null}

          {itinerary.length > 0 ? (
            <div id="itinerary" className="space-y-2 border-t pt-6 scroll-mt-20">
              <h2 className="text-lg font-semibold">Detailed Itinerary</h2>
              <ol className="space-y-2 text-sm leading-relaxed text-gray-700 dark:text-gray-300">
                {itinerary.map((d, i) => (
                  <li key={i} className="rounded-md border bg-gray-50 px-3 py-2 dark:bg-gray-900/40">
                    {d}
                  </li>
                ))}
              </ol>
            </div>
          ) : null}

          {costIncludes.length > 0 ? (
            <div id="cost-includes" className="space-y-2 border-t pt-6 scroll-mt-20">
              <h2 className="text-lg font-semibold">Cost Includes</h2>
              <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed text-gray-700 dark:text-gray-300">
                {costIncludes.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </div>
          ) : null}

          {costExcludes.length > 0 ? (
            <div id="cost-excludes" className="space-y-2 border-t pt-6 scroll-mt-20">
              <h2 className="text-lg font-semibold">Cost Excludes</h2>
              <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed text-gray-700 dark:text-gray-300">
                {costExcludes.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </div>
          ) : null}

          {faqs.length > 0 ? (
            <div id="faqs" className="space-y-2 border-t pt-6 scroll-mt-20">
              <h2 className="text-lg font-semibold">Frequently Asked Questions</h2>
              <div className="space-y-3">
                {faqs.map((f, i) => (
                  <div key={i} className="rounded-md border px-3 py-2.5">
                    <p className="text-sm font-medium">{f.question}</p>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{f.answer}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {extraServices.length > 0 ? (
            <div id="extra-services" className="space-y-2 border-t pt-6 scroll-mt-20">
              <h2 className="text-lg font-semibold">Extra Services</h2>
              <ul className="space-y-1.5 text-sm">
                {extraServices.map((s, i) => (
                  <li
                    key={i}
                    className="flex items-center justify-between rounded-md border px-3 py-2"
                  >
                    <span>{s.name}</span>
                    {s.price ? (
                      <span className="font-medium text-gray-700 dark:text-gray-300">
                        +${s.price}
                        {s.suffix ? `/${s.suffix}` : ""}
                      </span>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div id="reviews" className="space-y-4 border-t pt-6 scroll-mt-20">
            <h2 className="text-lg font-semibold">
              Reviews {reviews.length > 0 ? `(${reviews.length})` : ""}
            </h2>

            {reviews.length === 0 ? (
              <p className="text-sm text-gray-500">No reviews yet.</p>
            ) : (
              <div className="space-y-4">
                {reviews.map((r) => (
                  <div key={r.id} className="border-b pb-4 last:border-b-0">
                    <div className="flex items-center gap-2">
                      <span className="flex items-center gap-0.5 text-orange-500">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <StarIcon
                            key={i}
                            className={`h-3.5 w-3.5 ${i < r.rating ? "fill-orange-500" : "fill-none text-gray-300"}`}
                          />
                        ))}
                      </span>
                      <span className="text-sm font-medium">{r.authorName}</span>
                    </div>
                    {r.title ? <p className="mt-1 text-sm font-semibold">{r.title}</p> : null}
                    {r.body ? (
                      <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{r.body}</p>
                    ) : null}
                    {r.vendorReply ? (
                      <p className="mt-2 rounded-md bg-gray-50 px-3 py-2 text-xs text-gray-600 dark:bg-gray-900/40 dark:text-gray-400">
                        <span className="font-semibold">Vendor reply: </span>
                        {r.vendorReply}
                      </p>
                    ) : null}
                  </div>
                ))}
              </div>
            )}

            {reviewableBooking ? (
              result?.reviewSuccess ? (
                <p className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-700 dark:bg-green-900/20 dark:text-green-400">
                  Thanks for your review!
                </p>
              ) : (
                <Form method="post" className="space-y-3 rounded-lg border p-4">
                  <input type="hidden" name="intent" value="review" />
                  {result?.error ? <p className="text-sm text-red-600">{result.error}</p> : null}
                  <Label>Your rating</Label>
                  <div className="flex gap-3">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <label key={n} className="flex items-center gap-1 text-sm">
                        <input type="radio" name="rating" value={n} required className="accent-orange-600" />
                        {n}
                      </label>
                    ))}
                  </div>
                  <div>
                    <Label htmlFor="title">Title (optional)</Label>
                    <input
                      id="title"
                      name="title"
                      className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <Label htmlFor="body">Your review</Label>
                    <Textarea id="body" name="body" rows={3} />
                  </div>
                  <Button type="submit" size="sm">
                    Submit review
                  </Button>
                </Form>
              )
            ) : null}
          </div>
        </div>

        <div>
          <Card className="lg:sticky lg:top-24">
            <CardContent className="space-y-4">
              <div>
                <p className="text-xs text-gray-500">From</p>
                <p className="text-2xl font-bold">
                  {formatPrice(pkg.basePriceCents, pkg.currency)}
                </p>
              </div>

              {!user ? (
                <p className="rounded-md bg-orange-50 px-3 py-2 text-sm text-gray-700 dark:bg-orange-900/20 dark:text-gray-300">
                  <a
                    href={`/login?next=/packages/${pkg.slug}`}
                    className="font-medium text-orange-700 underline dark:text-orange-400"
                  >
                    Sign in
                  </a>{" "}
                  to book this experience.
                </p>
              ) : null}

              <Form method="post" className="space-y-4">
                <input type="hidden" name="intent" value="book" />
                {result?.error && !result?.reviewSuccess ? (
                  <p className="text-sm text-red-600">{result.error}</p>
                ) : null}

                <div>
                  <Label className="mb-2 block">Select an option</Label>
                  <div className="space-y-2">
                    {options.map((o, i) => (
                      <label
                        key={o.id}
                        className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border px-3 py-2.5 text-sm transition-colors hover:border-orange-400 has-[:checked]:border-orange-500 has-[:checked]:bg-orange-50 dark:has-[:checked]:bg-orange-900/20"
                      >
                        <span className="flex items-center gap-2">
                          <input
                            type="radio"
                            name="optionId"
                            value={o.id}
                            defaultChecked={i === 0}
                            required
                            className="h-4 w-4 accent-orange-600"
                          />
                          {o.name}
                        </span>
                        <span className="font-semibold">
                          {formatPrice(o.priceCents, o.currency)}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <Label htmlFor="travelDate">Travel date</Label>
                  <input
                    id="travelDate"
                    name="travelDate"
                    type="date"
                    required
                    className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <Label htmlFor="pax">Travelers</Label>
                  <input
                    id="pax"
                    name="pax"
                    type="number"
                    min={1}
                    defaultValue={1}
                    required
                    className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <Label htmlFor="customerName">Full name</Label>
                  <input
                    id="customerName"
                    name="customerName"
                    defaultValue={user?.name ?? ""}
                    required
                    className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <Label htmlFor="customerEmail">Email</Label>
                  <input
                    id="customerEmail"
                    name="customerEmail"
                    type="email"
                    defaultValue={user?.email ?? ""}
                    required
                    className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
                  />
                </div>

                <Button type="submit" className="w-full" size="lg">
                  Book now
                </Button>
                <p className="text-center text-xs text-gray-400">
                  Payment is not collected yet — this creates a pending
                  booking for the demo.
                </p>
              </Form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
