import { Form, Link, data, redirect } from "react-router";
import type { Route } from "./+types/packages.$slug";
import { getPackageBySlug } from "~/lib/packages.server";
import { formatPrice } from "~/components/package-card";
import { Badge } from "~/components/ui/badge";
import { Card, CardContent } from "~/components/ui/card";
import { Button } from "~/components/ui/button";
import { Label } from "~/components/ui/label";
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

export async function loader({ request, params }: Route.LoaderArgs) {
  const result = await getPackageBySlug(params.slug);
  if (!result) {
    throw new Response("Not found", { status: 404 });
  }
  const session = await getSession(request);
  return { ...result, user: session?.user ?? null };
}

export async function action({ request, params }: Route.ActionArgs) {
  const session = await getSession(request);
  if (!session?.user) {
    return redirect(`/login?next=/packages/${params.slug}`);
  }

  const form = await request.formData();
  const optionId = String(form.get("optionId") ?? "");
  const travelDate = String(form.get("travelDate") ?? "");
  const pax = Number(form.get("pax") ?? 1);
  const customerName = String(form.get("customerName") ?? "");
  const customerEmail = String(form.get("customerEmail") ?? "");

  const result = await getPackageBySlug(params.slug);
  if (!result) throw new Response("Not found", { status: 404 });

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

export default function PackageDetail({ loaderData, actionData }: Route.ComponentProps) {
  const { package: pkg, vendor, options, user } = loaderData;
  const error = (actionData as { error?: string } | undefined)?.error;
  const hasRating = pkg.ratingCount > 0;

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

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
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
            <div className="space-y-2 border-t pt-6">
              <h2 className="text-lg font-semibold">About this experience</h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-gray-700 dark:text-gray-300">
                {pkg.description}
              </p>
            </div>
          ) : null}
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
                {error ? (
                  <p className="text-sm text-red-600">{error}</p>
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
