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
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "~/components/ui/accordion";
import { PlaneIcon, ClockIcon, ShieldCheckIcon, BadgePercentIcon, HeadsetIcon } from "~/components/icons";
import { buildMeta, jsonLdMeta, SITE_URL } from "~/lib/seo";
import { formatPrice, useCurrency } from "~/lib/currency";

const FLIGHT_FAQS = [
  {
    question: "How do I book a domestic flight in Nepal on Tripshor?",
    answer:
      "Search your route and dates on this page, then send an enquiry from the result you want. Our team gets back to you with the fare and seat availability so you can confirm.",
  },
  {
    question: "Which airlines fly domestic routes in Nepal?",
    answer:
      "Buddha Air, Yeti Airlines, Shree Airlines, Summit Air and Tara Air operate the routes listed here, including the mountain airstrips at Lukla and Jomsom.",
  },
  {
    question: "What's the difference between Regular, Student and Labor fares?",
    answer:
      "These are the fare categories Nepali domestic airlines use. Student and labor fares are discounted for travellers who qualify; pick the one that applies to you when you search.",
  },
  {
    question: "Do I have to pay when I submit a flight enquiry?",
    answer:
      "No. An enquiry just asks our team to check live fares and availability for you. Payment is arranged afterward, once everything is confirmed.",
  },
  {
    question: "Can I search international flights from Kathmandu too?",
    answer:
      "Yes. Switch to the International Flights tab, pick a destination city, and choose one way or round trip the same way you would for a domestic route.",
  },
  {
    question: "What happens after I send an enquiry?",
    answer:
      "Someone from the Tripshor team reaches out directly, usually by phone or email, with confirmed pricing and the next steps.",
  },
] as const;

export function meta({}: Route.MetaArgs) {
  return [
    ...buildMeta({
      title: "Book Cheap Flights from Nepal - Tripshor",
      description:
        "Search Nepal domestic flights to Pokhara, Lukla, Jomsom and more, or browse international flights from Kathmandu. Compare airlines and fares, then enquire with Tripshor.",
      path: "/flights",
    }),
    jsonLdMeta({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Flights", item: `${SITE_URL}/flights` },
      ],
    }),
    jsonLdMeta({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FLIGHT_FAQS.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    }),
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const category = url.searchParams.get("category") === "international" ? "international" : "domestic";
  const from = url.searchParams.get("from") ?? undefined;
  const to = url.searchParams.get("to") ?? undefined;
  const tripType = url.searchParams.get("tripType") ?? "one_way";
  const fareType = url.searchParams.get("fareType") ?? "regular";
  const departureDate = url.searchParams.get("departureDate") ?? undefined;
  const returnDate = url.searchParams.get("returnDate") ?? undefined;
  const passengers = url.searchParams.get("passengers") ?? undefined;

  const isDomestic = category === "domestic";

  const [cities, intlOrigins, intlDestinations, domesticRoutes, internationalRoutes] =
    await Promise.all([
      listDomesticFlightCities(),
      listInternationalFlightOrigins(),
      listInternationalFlightDestinations(),
      isDomestic
        ? listPublishedFlightRoutes({ type: "domestic", fromCity: from, toCity: to })
        : Promise.resolve([]),
      isDomestic
        ? Promise.resolve([])
        : listPublishedFlightRoutes({ type: "international", fromCity: from, toCity: to }),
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
    search: { category, from, to, tripType, fareType, departureDate, returnDate, passengers },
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
  const { cities, intlOrigins, intlDestinations, domesticRoutes, internationalRoutes, search } = loaderData;
  const currency = useCurrency();
  const isDomesticSearch = search.category === "domestic";
  const hasSearch = Boolean(search.from || search.to);
  const hasDomesticSearch = isDomesticSearch && hasSearch;
  const hasIntlSearch = !isDomesticSearch && hasSearch;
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
          <h1 className="animate-in fade-in slide-in-from-bottom-4 text-3xl font-bold tracking-tight drop-shadow duration-700 sm:text-4xl">
            Flight Booking in Nepal
          </h1>
          <p className="animate-in fade-in slide-in-from-bottom-4 mx-auto mt-2 max-w-xl text-white/90 drop-shadow delay-100 duration-700">
            Domestic flights to Pokhara, Lukla, Jomsom and more, plus international routes out of
            Kathmandu to your next destination.
          </p>

          <div className="animate-in fade-in slide-in-from-bottom-4 mx-auto mt-6 max-w-5xl delay-150 duration-700">
            <FlightSearchForm
              domesticCities={cities}
              intlFromOptions={intlFromOptions}
              intlToOptions={intlToOptions}
              category={search.category}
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

      <div className="border-b bg-gray-50 dark:bg-gray-900/40">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 py-8 sm:grid-cols-3">
          {[
            {
              icon: ShieldCheckIcon,
              title: "One form, every route",
              body: "Compare domestic routes across Nepal and international flights from Kathmandu without checking five airline sites.",
            },
            {
              icon: BadgePercentIcon,
              title: "Regular, student or labor fare",
              body: "Pick the fare category that applies to you right from the search form, for one way or round trip.",
            },
            {
              icon: HeadsetIcon,
              title: "A person follows up, not a bot",
              body: "Send an enquiry and our team gets back to you with live fares and seat availability.",
            },
          ].map((item, i) => (
            <div
              key={item.title}
              className="animate-in fade-in slide-in-from-bottom-4 flex items-start gap-3 duration-700"
              style={{ animationDelay: `${i * 120}ms` }}
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-orange-100 text-orange-600 dark:bg-orange-950">
                <item.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="font-semibold">{item.title}</p>
                <p className="mt-0.5 text-sm text-gray-500">{item.body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {isDomesticSearch ? (
        <div className="mx-auto max-w-6xl px-4 py-10">
          <div className="mb-3 flex items-center gap-2">
            <PlaneIcon className="h-5 w-5 text-orange-600" />
            <h2 className="text-xl font-bold">Domestic Flights</h2>
          </div>
          <p className="mb-4 text-sm text-gray-500">
            {hasDomesticSearch
              ? `${domesticRoutes.length} option${domesticRoutes.length === 1 ? "" : "s"} found${
                  search.from || search.to ? ` for ${search.from || "anywhere"} → ${search.to || "anywhere"}` : ""
                }`
              : `${domesticRoutes.length} domestic route${domesticRoutes.length === 1 ? "" : "s"} available across Nepal`}
          </p>

          {domesticRoutes.length === 0 ? (
            <p className="text-gray-500">No domestic routes match that search yet. Try different cities.</p>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {domesticRoutes.map((r, i) => (
                <div
                  key={r.id}
                  className="animate-in fade-in slide-in-from-bottom-2 flex flex-col justify-between rounded-xl border bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:bg-gray-900"
                  style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}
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
                      {formatPrice(r.priceCents, currency)}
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
      ) : (
        <div className="mx-auto max-w-6xl px-4 py-10">
          <div className="mb-3 flex items-center gap-2">
            <PlaneIcon className="h-5 w-5 text-orange-600" />
            <h2 className="text-xl font-bold">International Flights</h2>
          </div>
          <p className="mb-4 text-sm text-gray-500">
            {hasIntlSearch
              ? `${internationalRoutes.length} option${internationalRoutes.length === 1 ? "" : "s"} found${
                  search.to ? ` for ${search.from || "Kathmandu"} → ${search.to}` : ""
                }`
              : `${internationalRoutes.length} international destination${internationalRoutes.length === 1 ? "" : "s"} available`}
          </p>

          {internationalRoutes.length === 0 ? (
            <p className="text-gray-500">No international destinations match that search yet.</p>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {internationalRoutes.map((r, i) => (
                <div
                  key={r.id}
                  className="animate-in fade-in slide-in-from-bottom-2 overflow-hidden rounded-xl border bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:bg-gray-900"
                  style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}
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
                        {formatPrice(r.priceCents, currency)}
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
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="border-t">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <h2 className="text-xl font-bold">Domestic and International Flights in Nepal</h2>
          <div className="mt-4 space-y-4 text-gray-600 dark:text-gray-400">
            <p>
              Nepal's terrain is part of what makes it worth visiting, and part of why getting
              around it by road can eat up days you'd rather spend elsewhere. A flight from
              Kathmandu to Lukla takes about 35 minutes; the alternative is a long, rough drive
              followed by days on foot. That's why domestic flights matter here more than in
              flatter countries. Buddha Air, Yeti Airlines, Shree Airlines, Summit Air and Tara Air
              fly the routes connecting Kathmandu with Pokhara, Bhairahawa, Bharatpur, Biratnagar,
              Nepalgunj, Dhangadhi, Janakpur, Bhadrapur, Simara, Tumlingtar, and the mountain
              airstrips at Lukla and Jomsom.
            </p>
            <p>
              Booking through Tripshor works the same way for every route: search, pick one way
              or round trip, and choose the fare category that applies to you (regular, student or
              labor). Send an enquiry and someone from our team follows up with the current fare
              and seat availability, rather than taking a card number on the spot.
            </p>
            <p>
              Kathmandu's international flights connect to hubs across Asia and the Gulf: Delhi
              and Mumbai with IndiGo and Air India, Bangkok with Thai Airways, Dubai with fly
              Dubai, Doha with Qatar Airways, Singapore and Kuala Lumpur with Singapore Airlines
              and Malaysia Airlines, Guangzhou and Kunming with China Southern and China Eastern,
              Hong Kong with Cathay Pacific, Seoul with Korean Air, and Istanbul with Turkish
              Airlines. Pick a destination, add your dates, and the same enquiry process applies.
            </p>
          </div>

          <h2 className="mt-10 text-xl font-bold">Frequently Asked Questions</h2>
          <Accordion type="single" collapsible className="mt-2">
            {FLIGHT_FAQS.map((faq) => (
              <AccordionItem key={faq.question} value={faq.question}>
                <AccordionTrigger>{faq.question}</AccordionTrigger>
                <AccordionContent>{faq.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </div>
  );
}
