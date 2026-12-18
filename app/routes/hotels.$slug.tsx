import { Form, Link, data } from "react-router";
import { format } from "date-fns";
import type { Route } from "./+types/hotels.$slug";
import { getPublishedHotelBySlug, createHotelInquiry } from "~/lib/hotels.server";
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
import { buildMeta, jsonLdMeta, SITE_URL } from "~/lib/seo";
import { formatPrice, useCurrency } from "~/lib/currency";

export function meta({ loaderData }: Route.MetaArgs) {
  if (!loaderData) return [{ title: "Tripshor" }];
  const { hotel } = loaderData;
  const title = `${hotel.name} — Tripshor Hotels`;
  const rawDescription =
    hotel.description || `Book ${hotel.name} in ${hotel.destination}, Nepal with Tripshor.`;
  const description =
    rawDescription.length > 155 ? `${rawDescription.slice(0, 152)}...` : rawDescription;

  return [
    ...buildMeta({
      title,
      description,
      path: `/hotels/${hotel.slug}`,
      image: hotel.coverImageUrl ?? undefined,
    }),
    jsonLdMeta([
      {
        "@context": "https://schema.org",
        "@type": "Hotel",
        name: hotel.name,
        description: hotel.description ?? undefined,
        image: hotel.coverImageUrl ?? undefined,
        address: { "@type": "PostalAddress", streetAddress: hotel.address ?? undefined, addressLocality: hotel.destination, addressCountry: "NP" },
        ...(hotel.starRating ? { starRating: { "@type": "Rating", ratingValue: hotel.starRating } } : {}),
        priceRange: `${hotel.currency} ${(hotel.pricePerNightCents / 100).toFixed(0)}`,
        url: `${SITE_URL}/hotels/${hotel.slug}`,
      },
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Hotels", item: `${SITE_URL}/hotels` },
          { "@type": "ListItem", position: 2, name: hotel.name, item: `${SITE_URL}/hotels/${hotel.slug}` },
        ],
      },
    ]),
  ];
}

export async function loader({ request, params }: Route.LoaderArgs) {
  const hotel = await getPublishedHotelBySlug(params.slug);
  if (!hotel) throw new Response("Not found", { status: 404 });
  const session = await getSession(request);
  const comments = await listApprovedComments("hotel", hotel.id);
  return {
    hotel: { ...hotel, coverImageUrl: r2PublicUrl(hotel.coverImageKey) },
    user: session?.user ?? null,
    comments,
  };
}

export async function action({ request, params }: Route.ActionArgs) {
  const hotel = await getPublishedHotelBySlug(params.slug);
  if (!hotel) throw new Response("Not found", { status: 404 });

  const form = await request.formData();
  const customerName = String(form.get("customerName") ?? "").trim();
  const customerEmail = String(form.get("customerEmail") ?? "").trim();
  const customerPhone = String(form.get("customerPhone") ?? "").trim();
  const checkIn = String(form.get("checkIn") ?? "").trim();
  const checkOut = String(form.get("checkOut") ?? "").trim();
  const guests = Number(form.get("guests") ?? "") || undefined;
  const message = String(form.get("message") ?? "").trim();

  if (!customerName || !customerEmail) {
    return data({ error: "Name and email are required." }, { status: 400 });
  }

  await createHotelInquiry({
    hotelId: hotel.id,
    customerName,
    customerEmail,
    customerPhone: customerPhone || undefined,
    checkIn: checkIn || undefined,
    checkOut: checkOut || undefined,
    guests,
    message: message || undefined,
  });

  try {
    await sendInquiryNotification({
      subject: `New hotel inquiry — ${hotel.name}`,
      fields: {
        Hotel: hotel.name,
        Name: customerName,
        Email: customerEmail,
        Phone: customerPhone,
        "Check-in": checkIn,
        "Check-out": checkOut,
        Guests: guests,
        Message: message,
      },
    });
  } catch (err) {
    console.error("Failed to send hotel inquiry notification email", err);
  }

  return data({ success: true });
}

export default function HotelDetail({ loaderData, actionData }: Route.ComponentProps) {
  const { hotel, user, comments } = loaderData;
  const currency = useCurrency();
  const result = actionData as { error?: string; success?: boolean } | undefined;
  const amenities = (hotel.amenities ?? "").split(",").map((s) => s.trim()).filter(Boolean);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <nav className="mb-4 flex items-center gap-1.5 text-xs text-gray-500">
        <Link to="/hotels" className="hover:underline">
          Hotels
        </Link>
        <span>/</span>
        <span className="text-gray-700 dark:text-gray-300">{hotel.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div>
            {hotel.coverImageUrl ? (
              <img
                src={hotel.coverImageUrl}
                alt={hotel.name}
                className="aspect-[16/9] w-full rounded-xl object-cover"
              />
            ) : (
              <div className="aspect-[16/9] w-full overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-800">
                <ImagePlaceholder logoClassName="h-14" />
              </div>
            )}
            <div className="mt-4 flex items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold">{hotel.name}</h1>
                <p className="text-sm text-gray-500">
                  {hotel.destination}
                  {hotel.address ? ` · ${hotel.address}` : ""}
                </p>
              </div>
              {hotel.starRating ? <Badge variant="secondary">{"★".repeat(hotel.starRating)}</Badge> : null}
            </div>
          </div>

          {hotel.description ? (
            <div>
              <h2 className="mb-2 text-lg font-semibold">About</h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-gray-700 dark:text-gray-300">
                {hotel.description}
              </p>
            </div>
          ) : null}

          {amenities.length > 0 ? (
            <div>
              <h2 className="mb-2 text-lg font-semibold">Amenities</h2>
              <div className="flex flex-wrap gap-2">
                {amenities.map((a) => (
                  <Badge key={a} variant="outline">
                    {a}
                  </Badge>
                ))}
              </div>
            </div>
          ) : null}

          <CommentSection
            entityType="hotel"
            entityId={hotel.id}
            comments={comments}
            currentUserName={user?.name}
          />
        </div>

        <div>
          <Card className="lg:sticky lg:top-24">
            <CardContent className="space-y-4">
              <p className="text-2xl font-bold text-orange-600">
                {formatPrice(hotel.pricePerNightCents, currency)}
                <span className="text-sm font-normal text-gray-500"> / night</span>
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
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor="checkIn">Check-in</Label>
                      <div className="mt-1">
                        <DatePicker id="checkIn" name="checkIn" min={format(new Date(), "yyyy-MM-dd")} />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="checkOut">Check-out</Label>
                      <div className="mt-1">
                        <DatePicker
                          id="checkOut"
                          name="checkOut"
                          min={format(new Date(), "yyyy-MM-dd")}
                          align="right"
                        />
                      </div>
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="guests">Guests</Label>
                    <input
                      id="guests"
                      name="guests"
                      type="number"
                      min={1}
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
