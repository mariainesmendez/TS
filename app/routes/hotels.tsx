import { Link } from "react-router";
import type { Route } from "./+types/hotels";
import { listPublishedHotels, listPublishedHotelDestinations } from "~/lib/hotels.server";
import { r2PublicUrl } from "~/lib/images.server";
import { ImagePlaceholder } from "~/components/image-placeholder";
import { cn } from "~/lib/utils";
import { buildMeta, jsonLdMeta, SITE_URL } from "~/lib/seo";
import { formatPrice, useCurrency } from "~/lib/currency";

export function meta({ loaderData }: Route.MetaArgs) {
  const destination = loaderData?.destination ?? null;
  const count = loaderData?.hotels.length ?? 0;

  const title = destination
    ? `Hotels in ${destination}, Nepal — Book & Compare | Tripshor`
    : "Hotels in Nepal — Kathmandu, Pokhara, Chitwan & More | Tripshor";
  const description = destination
    ? `Find and book hotels in ${destination}, Nepal. Compare ${count} verified propert${count === 1 ? "y" : "ies"} with transparent nightly rates.`
    : "Find and book hotels across Nepal — Kathmandu, Pokhara, Chitwan, Lumbini, and every trekking gateway town. Transparent nightly rates, no booking fees.";
  const path = destination ? `/hotels?destination=${encodeURIComponent(destination)}` : "/hotels";

  return [
    ...buildMeta({ title, description, path }),
    jsonLdMeta({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Hotels", item: `${SITE_URL}/hotels` },
        ...(destination
          ? [{ "@type": "ListItem", position: 2, name: destination, item: `${SITE_URL}${path}` }]
          : []),
      ],
    }),
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const destination = url.searchParams.get("destination") ?? undefined;
  const [hotels, destinations] = await Promise.all([
    listPublishedHotels(destination),
    listPublishedHotelDestinations(),
  ]);
  return {
    hotels: hotels.map((h) => ({ ...h, coverImageUrl: r2PublicUrl(h.coverImageKey) })),
    destination: destination ?? null,
    destinations,
  };
}

export default function Hotels({ loaderData }: Route.ComponentProps) {
  const { hotels, destination, destinations } = loaderData;
  const currency = useCurrency();

  return (
    <div>
      <section className="relative overflow-hidden border-b">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1566073771259-6a8506099945?w=2000&q=80&auto=format&fit=crop"
            alt="Hotel room with a mountain view"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/60" />
        </div>

        <div className="relative px-4 py-16 text-center text-white sm:py-20">
          <h1 className="text-3xl font-bold tracking-tight drop-shadow sm:text-4xl">
            Hotels in Nepal
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-white/90 drop-shadow">
            Find a place to stay before or after your trek, tour, or adventure.
          </p>

          <div className="mx-auto mt-6 flex max-w-4xl flex-wrap justify-center gap-2 rounded-xl bg-white p-2 shadow-lg">
            <Link
              to="/hotels"
              className={cn(
                "rounded-lg px-3.5 py-2.5 text-center text-sm font-medium whitespace-nowrap transition-colors",
                !destination ? "bg-orange-600 text-white" : "text-gray-700 hover:bg-gray-100",
              )}
            >
              All
            </Link>
            {destinations.map((d) => (
              <Link
                key={d}
                to={`/hotels?destination=${encodeURIComponent(d)}`}
                className={cn(
                  "rounded-lg px-3.5 py-2.5 text-center text-sm font-medium whitespace-nowrap transition-colors",
                  destination === d ? "bg-orange-600 text-white" : "text-gray-700 hover:bg-gray-100",
                )}
              >
                {d}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-8">
        <p className="mb-4 text-sm text-gray-500">
          {hotels.length} hotel{hotels.length === 1 ? "" : "s"} found
        </p>

        {hotels.length === 0 ? (
          <p className="text-gray-500">No hotels published yet{destination ? ` in ${destination}` : ""}.</p>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {hotels.map((h) => (
              <Link
                key={h.id}
                to={`/hotels/${h.slug}`}
                className="overflow-hidden rounded-xl border bg-white dark:bg-gray-900"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-gray-100 dark:bg-gray-800">
                  {h.coverImageUrl ? (
                    <img src={h.coverImageUrl} alt={h.name} className="h-full w-full object-cover" />
                  ) : (
                    <ImagePlaceholder logoClassName="h-10" />
                  )}
                </div>
                <div className="p-4">
                  <p className="font-semibold">{h.name}</p>
                  <p className="text-xs text-gray-500">
                    {h.destination}
                    {h.starRating ? ` · ${"★".repeat(h.starRating)}` : ""}
                  </p>
                  <p className="mt-2 text-sm font-bold text-orange-600">
                    {formatPrice(h.pricePerNightCents, currency)}
                    <span className="text-xs font-normal text-gray-500"> / night</span>
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
