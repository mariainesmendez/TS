import { Form, Link, data } from "react-router";
import type { Route } from "./+types/transport.$slug";
import { getPublishedVehicleBySlug, createVehicleInquiry } from "~/lib/transport.server";
import { listApprovedComments } from "~/lib/comments.server";
import { sendInquiryNotification } from "~/lib/email.server";
import { CommentSection } from "~/components/comment-section";
import { r2PublicUrl } from "~/lib/images.server";
import { getSession } from "~/lib/session.server";
import { Card, CardContent } from "~/components/ui/card";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Label } from "~/components/ui/label";
import { ImagePlaceholder } from "~/components/image-placeholder";
import { DatePicker } from "~/components/date-picker";
import { formatPrice, useCurrency } from "~/lib/currency";

export function meta({ loaderData }: Route.MetaArgs) {
  return [{ title: loaderData ? `${loaderData.vehicle.title} — Tripshor Transport` : "Tripshor" }];
}

export async function loader({ request, params }: Route.LoaderArgs) {
  const vehicle = await getPublishedVehicleBySlug(params.slug);
  if (!vehicle) throw new Response("Not found", { status: 404 });
  const session = await getSession(request);
  const comments = await listApprovedComments("vehicle", vehicle.id);
  return {
    vehicle: { ...vehicle, coverImageUrl: r2PublicUrl(vehicle.coverImageKey) },
    user: session?.user ?? null,
    comments,
  };
}

export async function action({ request, params }: Route.ActionArgs) {
  const vehicle = await getPublishedVehicleBySlug(params.slug);
  if (!vehicle) throw new Response("Not found", { status: 404 });

  const form = await request.formData();
  const customerName = String(form.get("customerName") ?? "").trim();
  const customerEmail = String(form.get("customerEmail") ?? "").trim();
  const customerPhone = String(form.get("customerPhone") ?? "").trim();
  const travelDate = String(form.get("travelDate") ?? "").trim();
  const pax = Number(form.get("pax") ?? "") || undefined;
  const message = String(form.get("message") ?? "").trim();

  if (!customerName || !customerEmail) {
    return data({ error: "Name and email are required." }, { status: 400 });
  }

  await createVehicleInquiry({
    vehicleId: vehicle.id,
    customerName,
    customerEmail,
    customerPhone: customerPhone || undefined,
    travelDate: travelDate || undefined,
    pax,
    message: message || undefined,
  });

  try {
    await sendInquiryNotification({
      subject: `New vehicle inquiry — ${vehicle.title}`,
      fields: {
        Vehicle: vehicle.title,
        Name: customerName,
        Email: customerEmail,
        Phone: customerPhone,
        "Travel date": travelDate,
        Passengers: pax,
        Message: message,
      },
    });
  } catch (err) {
    console.error("Failed to send vehicle inquiry notification email", err);
  }

  return data({ success: true });
}

export default function VehicleDetail({ loaderData, actionData }: Route.ComponentProps) {
  const { vehicle, user, comments } = loaderData;
  const currency = useCurrency();
  const result = actionData as { error?: string; success?: boolean } | undefined;
  const routeLabel =
    vehicle.fromLocation && vehicle.toLocation
      ? `${vehicle.fromLocation} → ${vehicle.toLocation}`
      : vehicle.title;
  const isAirport = vehicle.fromLocation?.includes("Airport") || vehicle.toLocation?.includes("Airport");
  const isScooterBike = /scooter|bike|bicycle/i.test(vehicle.vehicleTypeLabel);
  const backHref = /bus/i.test(vehicle.vehicleTypeLabel)
    ? "/transports"
    : isScooterBike
      ? "/scooter-bikes"
      : isAirport
        ? "/airport-transfers"
        : "/car-rentals";
  const backLabel = /bus/i.test(vehicle.vehicleTypeLabel)
    ? "Buses"
    : isScooterBike
      ? "Scooter/Bikes"
      : isAirport
        ? "Airport Transfers"
        : "Car Rentals";

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <nav className="mb-4 flex items-center gap-1.5 text-xs text-gray-500">
        <Link to={backHref} className="hover:underline">
          {backLabel}
        </Link>
        <span>/</span>
        <span className="text-gray-700 dark:text-gray-300">{routeLabel}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div>
            {vehicle.coverImageUrl ? (
              <img
                src={vehicle.coverImageUrl}
                alt={vehicle.title}
                className="aspect-[16/9] w-full rounded-xl object-cover"
              />
            ) : (
              <div className="aspect-[16/9] w-full overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-800">
                <ImagePlaceholder logoClassName="h-14" />
              </div>
            )}
            <div className="mt-4 flex items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold">{routeLabel}</h1>
                <p className="text-sm text-gray-500">
                  {vehicle.vehicleTypeLabel}
                  {vehicle.distanceLabel ? ` · ${vehicle.distanceLabel}` : ""}
                </p>
              </div>
              <Badge variant="secondary">
                {vehicle.tripType === "transfer"
                  ? "Transfer"
                  : vehicle.tripType === "day_tour"
                    ? "Day tour"
                    : "Tour package"}
              </Badge>
            </div>
          </div>

          {vehicle.description ? (
            <div>
              <h2 className="mb-2 text-lg font-semibold">About this trip</h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-gray-700 dark:text-gray-300">
                {vehicle.description}
              </p>
            </div>
          ) : null}

          <CommentSection
            entityType="vehicle"
            entityId={vehicle.id}
            comments={comments}
            currentUserName={user?.name}
          />
        </div>

        <div>
          <Card className="lg:sticky lg:top-24">
            <CardContent className="space-y-4">
              <p className="text-2xl font-bold text-orange-600">
                {vehicle.isFromPrice ? "from " : ""}{formatPrice(vehicle.priceCents, currency)}
                <span className="text-sm font-normal text-gray-500">
                  {vehicle.priceUnit === "person" ? " / person" : " / vehicle"}
                </span>
              </p>

              {result?.success ? (
                <p className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-700 dark:bg-green-900/20 dark:text-green-400">
                  Request sent — we'll confirm availability by email soon.
                </p>
              ) : (
                <Form method="post" className="space-y-3">
                  {result?.error ? <p className="text-sm text-red-600">{result.error}</p> : null}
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
                  <div>
                    <Label htmlFor="customerPhone">Phone</Label>
                    <input
                      id="customerPhone"
                      name="customerPhone"
                      className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor="travelDate">Travel date</Label>
                      <div className="mt-1">
                        <DatePicker id="travelDate" name="travelDate" />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="pax">Travelers</Label>
                      <input
                        id="pax"
                        name="pax"
                        type="number"
                        min={1}
                        className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="message">Message</Label>
                    <textarea
                      id="message"
                      name="message"
                      rows={3}
                      className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
                    />
                  </div>
                  <Button type="submit" className="w-full">
                    Request booking
                  </Button>
                  <p className="text-center text-xs text-gray-400">
                    Payment is not collected yet — this creates a pending booking request for the demo.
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
