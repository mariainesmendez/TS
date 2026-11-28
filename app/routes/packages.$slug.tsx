import { Form, data, redirect } from "react-router";
import type { Route } from "./+types/packages.$slug";
import { getPackageBySlug } from "~/lib/packages.server";
import { formatPrice } from "~/components/package-card";
import { Badge } from "~/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Button } from "~/components/ui/button";
import { Label } from "~/components/ui/label";
import { getDb } from "~/db/client";
import { bookings } from "~/db/schema";
import { getSession } from "~/lib/session.server";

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

export default function PackageDetail({ loaderData, actionData }: Route.ComponentProps) {
  const { package: pkg, vendor, options, user } = loaderData;
  const error = (actionData as { error?: string } | undefined)?.error;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Badge variant="secondary">{pkg.destination}</Badge>
          <h1 className="mt-2 text-2xl font-bold">{pkg.title}</h1>
          {vendor ? (
            <p className="mt-1 text-sm text-gray-500">
              Operated by {vendor.businessName}
            </p>
          ) : null}

          {pkg.coverImageKey ? (
            <img
              src={pkg.coverImageKey}
              alt={pkg.title}
              className="mt-4 aspect-video w-full rounded-lg object-cover"
            />
          ) : null}

          <div className="mt-6 space-y-2">
            <h2 className="font-semibold">About this experience</h2>
            <p className="text-sm leading-relaxed text-gray-700 dark:text-gray-300">
              {pkg.description}
            </p>
          </div>

          {pkg.durationMinutes ? (
            <p className="mt-4 text-sm text-gray-500">
              Duration: {Math.round(pkg.durationMinutes / 60)} hour(s)
            </p>
          ) : null}
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle>
                From {formatPrice(pkg.basePriceCents, pkg.currency)}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {!user ? (
                <p className="text-sm text-gray-600">
                  <a href={`/login?next=/packages/${pkg.slug}`} className="font-medium underline">
                    Sign in
                  </a>{" "}
                  to book this experience.
                </p>
              ) : null}
              <Form method="post" className="space-y-3">
                {error ? (
                  <p className="text-sm text-red-600">{error}</p>
                ) : null}

                <div>
                  <Label htmlFor="optionId">Option</Label>
                  <select
                    id="optionId"
                    name="optionId"
                    required
                    className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
                  >
                    {options.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.name} — {formatPrice(o.priceCents, o.currency)}
                      </option>
                    ))}
                  </select>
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

                <Button type="submit" className="w-full">
                  Book now
                </Button>
                <p className="text-xs text-gray-400">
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
