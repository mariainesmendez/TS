import { Form, Link, data, redirect } from "react-router";
import { format } from "date-fns";
import type { Route } from "./+types/packages.$slug";
import { getPackageBySlug } from "~/lib/packages.server";
import { listReviewsForPackage, getReviewableBooking, createReview } from "~/lib/reviews.server";
import { formatPrice } from "~/components/package-card";
import { useCurrency } from "~/lib/currency";
import { Badge } from "~/components/ui/badge";
import { Card, CardContent } from "~/components/ui/card";
import { Button } from "~/components/ui/button";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";
import { ImagePlaceholder } from "~/components/image-placeholder";
import { DatePicker } from "~/components/date-picker";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "~/components/ui/dialog";
import { r2PublicUrl } from "~/lib/images.server";
import { getDb } from "~/db/client";
import { bookings } from "~/db/schema";
import { getSession } from "~/lib/session.server";
import { recordRecentlyViewedCookie } from "~/lib/recently-viewed.server";
import { sendInquiryNotification } from "~/lib/email.server";
import { buildMeta, jsonLdMeta, SITE_URL } from "~/lib/seo";
import {
  StarIcon,
  MapPinIcon,
  ClockIcon,
  ShieldCheckIcon,
  CalendarCheckIcon,
  CalendarIcon,
  HeadsetIcon,
  CheckIcon,
  XCircleIcon,
  TicketIcon,
  GridIcon,
  MountainIcon,
  UsersIcon,
  MessageSquareIcon,
} from "~/components/icons";

export function meta({ loaderData }: Route.MetaArgs) {
  if (!loaderData) return [{ title: "Tripshor" }];
  const { package: pkg } = loaderData;
  const title = `${pkg.title} — Tripshor`;
  const rawDescription = pkg.summary || pkg.description || `Book ${pkg.title} in ${pkg.destination}, Nepal with Tripshor.`;
  const description =
    rawDescription.length > 155 ? `${rawDescription.slice(0, 152)}...` : rawDescription;
  const priceAmount = (pkg.basePriceCents / 100).toFixed(2);
  const faqs = parseJsonArray<{ question: string; answer: string }>(pkg.faqs);

  const jsonLdBlocks: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: pkg.title,
      description: rawDescription,
      image: pkg.coverImageUrl ?? undefined,
      ...(pkg.basePriceCents > 0
        ? {
            offers: {
              "@type": "Offer",
              price: priceAmount,
              priceCurrency: pkg.currency,
              availability: "https://schema.org/InStock",
              url: `${SITE_URL}/packages/${pkg.slug}`,
            },
          }
        : {}),
      ...(pkg.ratingCount > 0
        ? {
            aggregateRating: {
              "@type": "AggregateRating",
              ratingValue: (pkg.ratingAvg / 100).toFixed(2),
              reviewCount: pkg.ratingCount,
            },
          }
        : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        {
          "@type": "ListItem",
          position: 2,
          name: pkg.destination,
          item: `${SITE_URL}/search?destination=${encodeURIComponent(pkg.destination)}`,
        },
        { "@type": "ListItem", position: 3, name: pkg.title, item: `${SITE_URL}/packages/${pkg.slug}` },
      ],
    },
  ];

  if (faqs.length > 0) {
    jsonLdBlocks.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.answer },
      })),
    });
  }

  return [
    ...buildMeta({ title, description, path: `/packages/${pkg.slug}`, image: pkg.coverImageUrl ?? undefined }),
    jsonLdMeta(jsonLdBlocks),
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
  return data(
    {
      ...result,
      package: { ...result.package, coverImageUrl: r2PublicUrl(result.package.coverImageKey) },
      gallery: result.gallery.map((g) => ({ ...g, url: r2PublicUrl(g.objectKey) })),
      user: session?.user ?? null,
      reviews,
      reviewableBooking,
    },
    { headers: { "Set-Cookie": recordRecentlyViewedCookie(request, result.package.id) } },
  );
}

export async function action({ request, params }: Route.ActionArgs) {
  const form = await request.formData();
  const intent = String(form.get("intent") ?? "book");

  if (intent === "inquire") {
    const result = await getPackageBySlug(params.slug);
    if (!result) throw new Response("Not found", { status: 404 });

    const name = String(form.get("name") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    const message = String(form.get("message") ?? "").trim();
    if (!name || !email) {
      return data({ error: "Please fill in all fields." }, { status: 400 });
    }

    try {
      await sendInquiryNotification({
        subject: `Pricing inquiry — ${result.package.title}`,
        fields: {
          Package: result.package.title,
          Name: name,
          Email: email,
          Message: message,
        },
      });
    } catch (err) {
      console.error("Failed to send pricing inquiry notification email", err);
    }

    return data({ inquirySuccess: true });
  }

  const session = await getSession(request);
  if (!session?.user) {
    return redirect(`/login?next=/packages/${params.slug}`);
  }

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
  // /bookings/:voucherCode is a public, unauthenticated lookup (confirmation
  // links get emailed/shared), so the code itself is the only thing guarding
  // a booking's name/date/package details — give it real entropy rather than
  // reusing a slice of the booking id (8 hex chars was only 32 bits, brute-
  // forceable). This isn't user-typed anywhere, only linked, so length is free.
  const voucherCode = `TS-${crypto.randomUUID().replace(/-/g, "").toUpperCase()}`;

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

  try {
    await sendInquiryNotification({
      subject: `New package booking — ${result.package.title}`,
      fields: {
        Package: result.package.title,
        Option: option.name,
        Name: customerName,
        Email: customerEmail,
        "Travel date": travelDate,
        Pax: pax,
        Total: `${option.currency} ${(option.priceCents * pax) / 100}`,
        Voucher: voucherCode,
      },
    });
  } catch (err) {
    console.error("Failed to send package booking notification email", err);
  }

  return redirect(`/bookings/${voucherCode}`);
}

const TRUST_POINTS = [
  { icon: CalendarCheckIcon, text: "Free cancellation" },
  { icon: TicketIcon, text: "Reserve now & pay later" },
  { icon: ShieldCheckIcon, text: "Verified local operator" },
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

function overviewFactIcon(label: string) {
  const l = label.toLowerCase();
  if (/grade|difficulty|level|intensity/.test(l)) return MountainIcon;
  if (/age|weight/.test(l)) return UsersIcon;
  if (/season|weather|time of year/.test(l)) return CalendarIcon;
  if (/start|pickup|meeting|point|location/.test(l)) return MapPinIcon;
  if (/duration|length|hours|days/.test(l)) return ClockIcon;
  if (/group|size|capacity|people|traveler/.test(l)) return UsersIcon;
  if (/language/.test(l)) return MessageSquareIcon;
  return GridIcon;
}
type Faq = { question: string; answer: string };
type ExtraService = { name: string; price?: string; suffix?: string };

export default function PackageDetail({ loaderData, actionData }: Route.ComponentProps) {
  const { package: pkg, vendor, options, user, reviews, reviewableBooking, gallery } = loaderData;
  const currency = useCurrency();
  const result = actionData as
    | { error?: string; reviewSuccess?: boolean; inquirySuccess?: boolean }
    | undefined;
  const hasBookablePrice = pkg.basePriceCents > 0 && options.length > 0;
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

  const allPhotos = [
    ...(pkg.coverImageUrl ? [{ url: pkg.coverImageUrl, alt: pkg.title }] : []),
    ...gallery.filter((g) => g.url).map((g) => ({ url: g.url as string, alt: g.alt ?? pkg.title })),
  ];
  const heroImage = allPhotos[0]?.url;
  const sideThumbs = allPhotos.slice(1, 5);
  const extraPhotoCount = Math.max(0, allPhotos.length - 5);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
      <nav className="mb-3 flex items-center gap-1.5 text-sm text-gray-500">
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

      <h1 className="text-[28px] font-bold leading-tight text-gray-900 sm:text-[34px] dark:text-gray-50">
        {pkg.title}
      </h1>

      <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-gray-600 dark:text-gray-400">
        {hasRating ? (
          <span className="flex items-center gap-2">
            <span
              className="flex items-center gap-1 rounded-md px-2 py-1 text-sm font-semibold text-white"
              style={{ backgroundColor: "#1A2B49" }}
            >
              <StarIcon className="h-3.5 w-3.5 fill-white text-white" />
              {(pkg.ratingAvg / 100).toFixed(1)}
            </span>
            <a href="#reviews" className="font-medium text-gray-700 underline hover:text-gray-900 dark:text-gray-300">
              {pkg.ratingCount} reviews
            </a>
          </span>
        ) : null}
        <span className="flex items-center gap-1">
          <MapPinIcon className="h-4 w-4" />
          {pkg.destination}
        </span>
        {pkg.duration ? (
          <span className="flex items-center gap-1">
            <ClockIcon className="h-4 w-4" />
            {pkg.duration}
          </span>
        ) : null}
        {vendor ? <span>Operated by {vendor.businessName}</span> : null}
      </div>

      {heroImage && allPhotos.length === 1 ? (
        <div className="relative mt-4 w-full overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-800">
          <img
            src={heroImage}
            alt={pkg.title}
            className="mx-auto max-h-[420px] w-full object-contain"
          />
        </div>
      ) : heroImage ? (
        <Dialog>
          <div className="relative mt-4 grid grid-cols-4 grid-rows-2 gap-2 overflow-hidden rounded-xl sm:h-[420px]">
            <img
              src={heroImage}
              alt={pkg.title}
              className="col-span-4 row-span-2 aspect-[16/10] w-full object-cover sm:col-span-2 sm:aspect-auto sm:h-full"
            />
            {sideThumbs.map((img, i) => (
              <div key={img.url} className="relative col-span-1 hidden sm:block">
                <img src={img.url} alt={img.alt} className="h-full w-full object-cover" />
                {i === sideThumbs.length - 1 && extraPhotoCount > 0 ? (
                  <DialogTrigger asChild>
                    <button
                      type="button"
                      className="absolute inset-0 flex items-center justify-center bg-black/50 text-sm font-semibold text-white hover:bg-black/60"
                    >
                      +{extraPhotoCount} photos
                    </button>
                  </DialogTrigger>
                ) : null}
              </div>
            ))}
            {allPhotos.length > 1 ? (
              <DialogTrigger asChild>
                <button
                  type="button"
                  className="absolute right-3 bottom-3 flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-gray-900 shadow hover:bg-gray-100"
                >
                  <GridIcon className="h-4 w-4" />
                  View all photos ({allPhotos.length})
                </button>
              </DialogTrigger>
            ) : null}
          </div>
          <DialogContent className="max-h-[85vh] max-w-3xl overflow-y-auto sm:max-w-3xl">
            <DialogHeader>
              <DialogTitle>{pkg.title} — {allPhotos.length} photos</DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {allPhotos.map((img) => (
                <img
                  key={img.url}
                  src={img.url}
                  alt={img.alt}
                  className="aspect-square w-full rounded-lg object-cover"
                />
              ))}
            </div>
          </DialogContent>
        </Dialog>
      ) : (
        <div className="mt-4 aspect-[16/9] w-full overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-800 sm:h-[420px] sm:aspect-auto">
          <ImagePlaceholder logoClassName="h-16" />
        </div>
      )}

      <div className="mt-5 flex flex-wrap gap-2.5">
        {TRUST_POINTS.map((t) => (
          <span
            key={t.text}
            className="flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm text-gray-700 dark:text-gray-300"
          >
            <t.icon className="h-4 w-4 flex-shrink-0 text-orange-600" />
            {t.text}
          </span>
        ))}
      </div>

      {/* Section nav bar hidden for now — was: sticky top-16 z-10 flex */}
      <div className="hidden mt-6 gap-6 overflow-x-auto border-b bg-white/95 backdrop-blur dark:bg-gray-950/95">
        {visibleSections.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            className="whitespace-nowrap border-b-2 border-transparent py-3 text-sm font-semibold text-gray-500 hover:border-gray-900 hover:text-gray-900 dark:hover:border-gray-100 dark:hover:text-gray-100"
          >
            {s.label}
          </a>
        ))}
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-3">
        <div className="space-y-10 lg:col-span-2">
          <div id="overview" className="space-y-5 scroll-mt-32">
            {pkg.summary ? (
              <p className="text-base leading-relaxed text-gray-800 dark:text-gray-200">
                {pkg.summary}
              </p>
            ) : null}

            {highlights.length > 0 ? (
              <ul id="highlights" className="scroll-mt-32 space-y-2.5 text-sm leading-relaxed text-gray-700 dark:text-gray-300">
                {highlights.map((h, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <CheckIcon className="mt-0.5 h-4 w-4 flex-shrink-0 text-green-600" />
                    {h}
                  </li>
                ))}
              </ul>
            ) : null}

            {pkg.description ? (
              <p className="whitespace-pre-line text-sm leading-relaxed text-gray-700 dark:text-gray-300">
                {pkg.description}
              </p>
            ) : null}

            {overviewFacts.length > 0 ? (
              <div className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2">
                {overviewFacts.map((f, i) => {
                  const Icon = overviewFactIcon(f.label);
                  return (
                    <div key={i} className="flex items-start gap-3">
                      <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600 dark:bg-orange-900/20">
                        <Icon className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-gray-50">{f.label}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{f.value}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : null}
          </div>

          {itinerary.length > 0 ? (
            <div id="itinerary" className="border-t pt-8 scroll-mt-32">
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-50">Detailed Itinerary</h2>
              <ol className="mt-5 space-y-6 border-l-2 pl-6 dark:border-gray-800">
                {itinerary.map((d, i) => (
                  <li key={i} className="relative text-sm leading-relaxed text-gray-700 dark:text-gray-300">
                    <span
                      className="absolute -left-[37px] flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold text-white"
                      style={{ backgroundColor: "#1A2B49" }}
                    >
                      {i + 1}
                    </span>
                    {d}
                  </li>
                ))}
              </ol>
            </div>
          ) : null}

          {costIncludes.length > 0 || costExcludes.length > 0 ? (
            <div className="grid gap-8 border-t pt-8 sm:grid-cols-2">
              {costIncludes.length > 0 ? (
                <div id="cost-includes" className="space-y-3 scroll-mt-32">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-gray-50">
                    What&apos;s included
                  </h2>
                  <ul className="space-y-2.5 text-sm leading-relaxed text-gray-700 dark:text-gray-300">
                    {costIncludes.map((c, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <CheckIcon className="mt-0.5 h-4 w-4 flex-shrink-0 text-green-600" />
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {costExcludes.length > 0 ? (
                <div id="cost-excludes" className="space-y-3 scroll-mt-32">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-gray-50">
                    What&apos;s not included
                  </h2>
                  <ul className="space-y-2.5 text-sm leading-relaxed text-gray-700 dark:text-gray-300">
                    {costExcludes.map((c, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <XCircleIcon className="mt-0.5 h-4 w-4 flex-shrink-0 text-red-500" />
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          ) : null}

          {extraServices.length > 0 ? (
            <div id="extra-services" className="space-y-3 border-t pt-8 scroll-mt-32">
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-50">Extra Services</h2>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {extraServices.map((s, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between rounded-xl border px-3.5 py-3 text-sm"
                  >
                    <span>{s.name}</span>
                    {s.price ? (
                      <span className="font-semibold text-gray-700 dark:text-gray-300">
                        +${s.price}
                        {s.suffix ? `/${s.suffix}` : ""}
                      </span>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {faqs.length > 0 ? (
            <div id="faqs" className="space-y-3 border-t pt-8 scroll-mt-32">
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-50">
                Frequently Asked Questions
              </h2>
              <div className="divide-y rounded-xl border">
                {faqs.map((f, i) => (
                  <details key={i} className="group px-4 py-3 open:pb-3.5">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-gray-900 dark:text-gray-100">
                      {f.question}
                      <span className="text-gray-400 transition-transform group-open:rotate-45">+</span>
                    </summary>
                    <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-400">
                      {f.answer}
                    </p>
                  </details>
                ))}
              </div>
            </div>
          ) : null}

          <div id="reviews" className="space-y-5 border-t pt-8 scroll-mt-32">
            <div className="flex items-center gap-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-50">Reviews</h2>
              {hasRating ? (
                <span className="flex items-center gap-1.5 text-sm text-gray-600 dark:text-gray-400">
                  <span className="flex items-center gap-0.5 text-orange-500">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <StarIcon
                        key={i}
                        className={`h-4 w-4 ${i < Math.round(pkg.ratingAvg / 100) ? "fill-orange-500" : "fill-none text-gray-300"}`}
                      />
                    ))}
                  </span>
                  <span className="font-semibold text-gray-900 dark:text-gray-100">
                    {(pkg.ratingAvg / 100).toFixed(1)}
                  </span>
                  ({pkg.ratingCount} reviews)
                </span>
              ) : null}
            </div>

            {reviews.length === 0 ? (
              <p className="text-sm text-gray-500">No reviews yet — be the first to share your experience.</p>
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
                <Form method="post" className="space-y-3 rounded-xl border p-4">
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
            ) : !user ? (
              <p className="text-sm text-gray-500">
                <Link to="/login" className="font-medium text-orange-600 hover:underline">
                  Sign in
                </Link>{" "}
                to post a review.
              </p>
            ) : (
              <p className="text-sm text-gray-500">
                Complete a booking for this experience to leave a verified review.
              </p>
            )}
          </div>
        </div>

        <div>
          <Card className="rounded-2xl shadow-lg lg:sticky lg:top-32">
            <CardContent className="space-y-4">
              {hasBookablePrice ? (
                <div>
                  <p className="text-xs text-gray-500">From</p>
                  <p className="text-3xl font-bold">
                    {formatPrice(pkg.basePriceCents, currency)}
                    <span className="text-sm font-normal text-gray-500"> / person</span>
                  </p>
                </div>
              ) : (
                <div>
                  <p className="text-xs text-gray-500">Price</p>
                  <p className="text-2xl font-bold">Inquire for pricing</p>
                </div>
              )}

              {hasBookablePrice && !user ? (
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

              {!hasBookablePrice ? (
                result?.inquirySuccess ? (
                  <p className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-700 dark:bg-green-900/20 dark:text-green-400">
                    Thanks! We will reply with pricing by email soon.
                  </p>
                ) : (
                  <Form method="post" className="space-y-4">
                    <input type="hidden" name="intent" value="inquire" />
                    {result?.error ? (
                      <p className="text-sm text-red-600">{result.error}</p>
                    ) : null}
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      This trip doesn't have a listed price yet. Send us your
                      details and we will get back to you with a quote.
                    </p>
                    <div>
                      <Label htmlFor="inquireName">Full name</Label>
                      <input
                        id="inquireName"
                        name="name"
                        defaultValue={user?.name ?? ""}
                        required
                        className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <Label htmlFor="inquireEmail">Email</Label>
                      <input
                        id="inquireEmail"
                        name="email"
                        type="email"
                        defaultValue={user?.email ?? ""}
                        required
                        className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <Label htmlFor="inquireMessage">Message (optional)</Label>
                      <Textarea
                        id="inquireMessage"
                        name="message"
                        rows={3}
                        placeholder="Travel dates, number of people, anything else we should know"
                      />
                    </div>
                    <Button type="submit" className="w-full" size="lg">
                      Inquire now
                    </Button>
                  </Form>
                )
              ) : (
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
                          {formatPrice(o.priceCents, currency)}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <Label htmlFor="travelDate">Travel date</Label>
                  <div className="mt-1">
                    <DatePicker id="travelDate" name="travelDate" required min={format(new Date(), "yyyy-MM-dd")} />
                  </div>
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
                  Check availability
                </Button>

                <ul className="space-y-1.5 text-xs text-gray-500">
                  <li className="flex items-center gap-1.5">
                    <CheckIcon className="h-3.5 w-3.5 flex-shrink-0 text-green-600" />
                    Free cancellation available
                  </li>
                  <li className="flex items-center gap-1.5">
                    <CheckIcon className="h-3.5 w-3.5 flex-shrink-0 text-green-600" />
                    Reserve now & pay later
                  </li>
                </ul>
                <p className="text-center text-xs text-gray-400">
                  Payment is not collected yet — this creates a pending
                  booking for the demo.
                </p>
              </Form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
