import type { Route } from "./+types/flights";
import { data } from "react-router";
import {
  listDomesticFlightCities,
  listInternationalFlightOrigins,
  listInternationalFlightDestinations,
  listPublishedFlightRoutes,
  createFlightInquiry,
} from "~/lib/flights.server";
import { sendInquiryNotification } from "~/lib/email.server";
import { r2PublicUrl } from "~/lib/images.server";
import { ImagePlaceholder } from "~/components/image-placeholder";
import { FlightSearchForm } from "~/components/flight-search-form";
import { FlightInquiryDialog } from "~/components/flight-inquiry-dialog";
import { Button } from "~/components/ui/button";
import { PlaneIcon, ClockIcon } from "~/components/icons";
import { buildMeta, jsonLdMeta, SITE_URL } from "~/lib/seo";

export function meta({}: Route.MetaArgs) {
  return [
    ...buildMeta({
      title: "Flights — Domestic & International Flight Booking | Tripshor",
      description:
        "Search domestic flights across Nepal and browse international flight destinations. Compare airlines and fares, then book with Tripshor.",
      path: "/flights",
    }),
    jsonLdMeta({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Flights", item: `${SITE_URL}/flights` },
      ],
    }),
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const from = url.searchParams.get("from") ?? undefined;
  const to = url.searchParams.get("to") ?? undefined;
  const tripType = url.searchParams.get("tripType") ?? "one_way";
  const fareType = url.searchParams.get("fareType") ?? "regular";
  const departureDate = url.searchParams.get("departureDate") ?? undefined;
  const returnDate = url.searchParams.get("returnDate") ?? undefined;
  const passengers = url.searchParams.get("passengers") ?? undefined;

  const iFrom = url.searchParams.get("iFrom") ?? undefined;
  const iTo = url.searchParams.get("iTo") ?? undefined;
  const iTripType = url.searchParams.get("iTripType") ?? "one_way";
  const iFareType = url.searchParams.get("iFareType") ?? "regular";
  const iDepartureDate = url.searchParams.get("iDepartureDate") ?? undefined;
  const iReturnDate = url.searchParams.get("iReturnDate") ?? undefined;
  const iPassengers = url.searchParams.get("iPassengers") ?? undefined;

  const [cities, intlOrigins, intlDestinations, domesticRoutes, internationalRoutes] =
    await Promise.all([
      listDomesticFlightCities(),
      listInternationalFlightOrigins(),
      listInternationalFlightDestinations(),
      listPublishedFlightRoutes({ type: "domestic", fromCity: from, toCity: to }),
      listPublishedFlightRoutes({ type: "international", fromCity: iFrom, toCity: iTo }),
    ]);

  return {
    cities,
    intlOrigins,
    intlDestinations,
    domesticRoutes,
    internationalRoutes: internationalRoutes.map((r) => ({
      ...r,
      coverImageUrl: r2PublicUrl(r.coverImageKey),
    })),
    search: { from, to, tripType, fareType, departureDate, returnDate, passengers },
    intlSearch: {
      from: iFrom,
      to: iTo,
      tripType: iTripType,
      fareType: iFareType,
      departureDate: iDepartureDate,
      returnDate: iReturnDate,
      passengers: iPassengers,
    },
  };
}

export async function action({ request }: Route.ActionArgs) {
  const form = await request.formData();
  const routeId = String(form.get("routeId") ?? "").trim() || undefined;
  const fromCity = String(form.get("fromCity") ?? "").trim();
  const toCity = String(form.get("toCity") ?? "").trim();
  const tripType = (String(form.get("tripType") ?? "one_way")) as "one_way" | "round_trip";
  const fareType = (String(form.get("fareType") ?? "regular")) as "regular" | "student" | "labor";
  const departureDate = String(form.get("departureDate") ?? "").trim() || undefined;
  const returnDate = String(form.get("returnDate") ?? "").trim() || undefined;
  const passengers = Number(form.get("passengers") ?? "") || undefined;
  const customerName = String(form.get("customerName") ?? "").trim();
  const customerEmail = String(form.get("customerEmail") ?? "").trim();
  const customerPhone = String(form.get("customerPhone") ?? "").trim();

  if (!fromCity || !toCity || !customerName || !customerEmail) {
    return data({ error: "Please fill in your name, email, and route details." }, { status: 400 });
  }

  await createFlightInquiry({
    routeId,
    tripType,
    fareType,
    fromCity,
    toCity,
    departureDate,
    returnDate,
    passengers,
    customerName,
    customerEmail,
    customerPhone: customerPhone || undefined,
  });

  try {
    await sendInquiryNotification({
      subject: `New flight inquiry — ${fromCity} → ${toCity}`,
      fields: {
        Route: `${fromCity} → ${toCity}`,
        "Trip type": tripType === "round_trip" ? "Round trip" : "One way",
        "Fare type": fareType,
        Name: customerName,
        Email: customerEmail,
        Phone: customerPhone,
        Departure: departureDate,
        Return: returnDate,
        Passengers: passengers,
      },
    });
  } catch (err) {
    console.error("Failed to send flight inquiry notification email", err);
  }

  return data({ success: true });
}

export default function Flights({ loaderData }: Route.ComponentProps) {
  const { cities, intlOrigins, intlDestinations, domesticRoutes, internationalRoutes, search, intlSearch } =
    loaderData;
  const hasSearch = Boolean(search.from || search.to);
  const hasIntlSearch = Boolean(intlSearch.from || intlSearch.to);
  const cityOptions = cities.map((c) => ({ value: c, label: c }));
  const intlFromOptions = intlOrigins.map((c) => ({ value: c, label: c }));
  const intlToOptions = intlDestinations.map((d) => ({
    value: d.city,
    label: d.country ? `${d.city}, ${d.country}` : d.city,
  }));

  return (
    <div>
      <section className="relative overflow-hidden border-b">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=2000&q=80&auto=format&fit=crop"
            alt="Airplane wing above the clouds"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/60" />
        </div>

        <div className="relative px-4 py-16 text-center text-white sm:py-20">
          <h1 className="text-3xl font-bold tracking-tight drop-shadow sm:text-4xl">Flights</h1>
          <p className="mx-auto mt-2 max-w-xl text-white/90 drop-shadow">
            Domestic flights across Nepal, and international routes to your next destination.
          </p>

          <div className="mx-auto mt-6 max-w-5xl">
            <FlightSearchForm
              fromOptions={cityOptions}
              toOptions={cityOptions}
              from={search.from}
              to={search.to}
              tripType={search.tripType}
              fareType={search.fareType}
              departureDate={search.departureDate}
              returnDate={search.returnDate}
              passengers={search.passengers}
            />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="mb-3 flex items-center gap-2">
          <PlaneIcon className="h-5 w-5 text-orange-600" />
          <h2 className="text-xl font-bold">Domestic Flights</h2>
        </div>
        <p className="mb-4 text-sm text-gray-500">
          {hasSearch
            ? `${domesticRoutes.length} option${domesticRoutes.length === 1 ? "" : "s"} found${
                search.from || search.to ? ` for ${search.from || "anywhere"} → ${search.to || "anywhere"}` : ""
              }`
            : `${domesticRoutes.length} domestic route${domesticRoutes.length === 1 ? "" : "s"} available across Nepal`}
        </p>

        {domesticRoutes.length === 0 ? (
          <p className="text-gray-500">No domestic routes match that search yet. Try different cities.</p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {domesticRoutes.map((r) => (
              <div
                key={r.id}
                className="flex flex-col justify-between rounded-xl border bg-white p-4 dark:bg-gray-900"
              >
                <div>
                  <p className="text-xs font-semibold text-gray-400">{r.airline}</p>
                  <p className="mt-1 font-semibold">
                    {r.fromCity} <span className="text-gray-400">→</span> {r.toCity}
                  </p>
                  {r.durationLabel ? (
                    <p className="mt-1 flex items-center gap-1 text-xs text-gray-500">
                      <ClockIcon className="h-3.5 w-3.5" />
                      {r.durationLabel}
                    </p>
                  ) : null}
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <p className="text-lg font-bold text-orange-600">
                    {r.isFromPrice ? "from " : ""}
                    {r.currency} {(r.priceCents / 100).toLocaleString()}
                  </p>
                  <FlightInquiryDialog
                    routeId={r.id}
                    fromCity={r.fromCity}
                    toCity={r.toCity}
                    tripType={search.tripType as "one_way" | "round_trip"}
                    fareType={search.fareType}
                    trigger={
                      <Button size="sm" variant="outline">
                        Enquire
                      </Button>
                    }
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="border-t bg-gray-50 dark:bg-gray-900/40">
        <div className="mx-auto max-w-6xl px-4 py-10">
          <div className="mb-3 flex items-center gap-2">
            <PlaneIcon className="h-5 w-5 text-orange-600" />
            <h2 className="text-xl font-bold">International Flights</h2>
          </div>
          <p className="mb-4 text-sm text-gray-500">
            Pick a destination country and your dates — our team confirms fares and availability.
          </p>

          <div className="mb-6 max-w-5xl">
            <FlightSearchForm
              namePrefix="i"
              fromOptions={intlFromOptions}
              toOptions={intlToOptions}
              fromPlaceholder="Kathmandu"
              toPlaceholder="Select destination"
              allowSwap={false}
              from={intlSearch.from}
              to={intlSearch.to}
              tripType={intlSearch.tripType}
              fareType={intlSearch.fareType}
              departureDate={intlSearch.departureDate}
              returnDate={intlSearch.returnDate}
              passengers={intlSearch.passengers}
            />
          </div>

          <p className="mb-4 text-sm text-gray-500">
            {hasIntlSearch
              ? `${internationalRoutes.length} option${internationalRoutes.length === 1 ? "" : "s"} found${
                  intlSearch.to ? ` for ${intlSearch.from || "Kathmandu"} → ${intlSearch.to}` : ""
                }`
              : `${internationalRoutes.length} international destination${internationalRoutes.length === 1 ? "" : "s"} available`}
          </p>

          {internationalRoutes.length === 0 ? (
            <p className="text-gray-500">No international destinations match that search yet.</p>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {internationalRoutes.map((r) => (
                <div
                  key={r.id}
                  className="overflow-hidden rounded-xl border bg-white dark:bg-gray-900"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-gray-100 dark:bg-gray-800">
                    {r.coverImageUrl ? (
                      <img src={r.coverImageUrl} alt={r.toCity} className="h-full w-full object-cover" />
                    ) : (
                      <ImagePlaceholder logoClassName="h-10" />
                    )}
                  </div>
                  <div className="p-4">
                    <p className="font-semibold">{r.toCity}</p>
                    <p className="text-xs text-gray-500">
                      {r.toCountry ?? ""} · {r.airline}
                    </p>
                    <div className="mt-3 flex items-center justify-between">
                      <p className="text-sm font-bold text-orange-600">
                        {r.isFromPrice ? "from " : ""}
                        {r.currency} {(r.priceCents / 100).toLocaleString()}
                      </p>
                      <FlightInquiryDialog
                        routeId={r.id}
                        fromCity={r.fromCity}
                        toCity={r.toCity}
                        tripType={intlSearch.tripType as "one_way" | "round_trip"}
                        fareType={intlSearch.fareType}
                        trigger={
                          <Button size="sm" variant="outline">
                            Enquire
                          </Button>
                        }
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
