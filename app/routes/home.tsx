import { useRef } from "react";
import { Link, Form } from "react-router";
import type { Route } from "./+types/home";
import { listPackages, countPackages, getPackagesByIds } from "~/lib/packages.server";
import { getSession } from "~/lib/session.server";
import { listWishlistedPackageIds } from "~/lib/wishlist.server";
import { parseRecentlyViewed } from "~/lib/recently-viewed.server";
import { REGION_HIGHLIGHTS, CATEGORIES, ACTIVITY_TYPES } from "~/lib/constants";
import { PackageCard } from "~/components/package-card";
import { formatPrice, useCurrency } from "~/lib/currency";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import {
  CompassIcon,
  MountainIcon,
  MountainFlagIcon,
  MapIcon,
  HelicopterIcon,
  FootprintsIcon,
  CarIcon,
  UsersIcon,
  ShieldCheckIcon,
  BadgePercentIcon,
  HeadsetIcon,
  CalendarCheckIcon,
  ChevronDownIcon,
  SpaIcon,
  HomeIcon,
  PlaneIcon,
  GridIcon,
  SparklesIcon,
  StarIcon,
  AppleIcon,
  GooglePlayIcon,
  ParaglidingIcon,
  RaftingIcon,
  BungeeIcon,
  BinocularsIcon,
  KayakIcon,
  ChefHatIcon,
  HorseshoeIcon,
  CableCarIcon,
  BrickWallIcon,
  ZiplineIcon,
  AtvIcon,
  BikeIcon,
  DropletsIcon,
  PlaneTakeoffIcon,
  TargetIcon,
  TentIcon,
  WavesIcon,
  SkateIcon,
} from "~/components/icons";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/dialog";
import { buildMeta, jsonLdMeta, SITE_URL } from "~/lib/seo";

export function meta({}: Route.MetaArgs) {
  return [
    ...buildMeta({
      title: "Nepal Trekking, Tours & Travel Packages | Tripshor",
      description:
        "Book trekking, peak climbing, expeditions, tours, heli tours, transport, hotels, and guide & porter hiring with trusted local operators across Nepal.",
      path: "/",
    }),
    jsonLdMeta({
      "@context": "https://schema.org",
      "@type": "TravelAgency",
      name: "Tripshor",
      url: SITE_URL,
      logo: `${SITE_URL}/logo-red.webp`,
      image: `${SITE_URL}/logo-red.webp`,
      description:
        "Nepal travel marketplace for trekking, peak climbing, expeditions, tours, transport, hotels, and verified guide & porter hiring.",
      areaServed: { "@type": "Country", name: "Nepal" },
      sameAs: [
        "https://facebook.com/tripshor",
        "https://instagram.com/trip.shor",
        "https://tiktok.com/@tripshor",
      ],
      contactPoint: [
        {
          "@type": "ContactPoint",
          telephone: "+977-9809208687",
          email: "contact@tripshor.com",
          contactType: "customer service",
          areaServed: "NP",
          availableLanguage: ["English", "Nepali"],
        },
      ],
    }),
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  const session = await getSession(request);
  const recentlyViewedIds = parseRecentlyViewed(request);

  const [featured, wishlistedIds, regionCounts, recentlyViewed] = await Promise.all([
    listPackages({ category: "trekking" }),
    session?.user ? listWishlistedPackageIds(session.user.id) : Promise.resolve(new Set<string>()),
    Promise.all(
      REGION_HIGHLIGHTS.map((r) =>
        countPackages({ subcategory: new URLSearchParams(r.query).get("subcategory") ?? undefined }),
      ),
    ),
    getPackagesByIds(recentlyViewedIds),
  ]);

  return {
    featured,
    wishlistedIds: [...wishlistedIds],
    regionCounts,
    recentlyViewed,
  };
}

const CATEGORY_ICONS = {
  Mountain: MountainIcon,
  MountainFlag: MountainFlagIcon,
  Compass: CompassIcon,
  Map: MapIcon,
  Helicopter: HelicopterIcon,
  Footprints: FootprintsIcon,
  Car: CarIcon,
  Users: UsersIcon,
  Spa: SpaIcon,
  Sparkles: SparklesIcon,
} as const;

const CATEGORY_ICON_STYLE = {
  bg: "bg-gray-900 dark:bg-gray-100",
  fg: "text-white dark:text-gray-900",
};

const CATEGORY_STYLES: Record<string, { bg: string; fg: string }> = {
  trekking: CATEGORY_ICON_STYLE,
  peak_climbing: CATEGORY_ICON_STYLE,
  expedition: CATEGORY_ICON_STYLE,
  tours: CATEGORY_ICON_STYLE,
  heli_tour: CATEGORY_ICON_STYLE,
  hiking: CATEGORY_ICON_STYLE,
  vehicles: CATEGORY_ICON_STYLE,
  guide_porter: CATEGORY_ICON_STYLE,
  spa_massages: CATEGORY_ICON_STYLE,
  activities: CATEGORY_ICON_STYLE,
};

const QUICK_CATEGORIES = CATEGORIES.map((c) => ({
  value: c.value,
  label: c.value === "guide_porter" ? "Guide & Porter" : c.label,
  icon: CATEGORY_ICONS[c.icon],
  ...CATEGORY_STYLES[c.value],
  href:
    c.value === "heli_tour"
      ? "/heli-tour"
      : c.value === "vehicles"
        ? "/car-rentals"
        : c.value === "guide_porter"
          ? "/guides"
          : c.value === "spa_massages"
            ? "/spa-massages"
            : `/search?category=${c.value}`,
}));

const FEATURED_CATEGORY_VALUES = ["trekking", "tours", "vehicles", "guide_porter"] as const;
const FEATURED_CATEGORIES = FEATURED_CATEGORY_VALUES.map(
  (value) => QUICK_CATEGORIES.find((c) => c.value === value)!,
);
const HOTELS_TILE = {
  value: "hotels",
  label: "Hotels",
  icon: HomeIcon,
  ...CATEGORY_ICON_STYLE,
  href: "/hotels",
};
const FLIGHTS_TILE = {
  value: "flights",
  label: "Flights",
  icon: PlaneIcon,
  ...CATEGORY_ICON_STYLE,
  href: "/flights",
};

const ACTIVITY_ICONS: Record<(typeof ACTIVITY_TYPES)[number], typeof SparklesIcon> = {
  Paragliding: ParaglidingIcon,
  Rafting: RaftingIcon,
  "Bungee Jumping": BungeeIcon,
  "Jungle Safaris": BinocularsIcon,
  Kayaking: KayakIcon,
  "Cooking Class": ChefHatIcon,
  "Horseback Riding": HorseshoeIcon,
  "Cable Car": CableCarIcon,
  "Wall Climbing": BrickWallIcon,
  Zipline: ZiplineIcon,
  "ATV Tour": AtvIcon,
  "Sky Cycling": BikeIcon,
  Canyoning: DropletsIcon,
  "Ultralight Flight": PlaneTakeoffIcon,
  Archery: TargetIcon,
  "Camping Tour": TentIcon,
  "Water Park": WavesIcon,
  Skating: SkateIcon,
};

const ACTIVITY_TILES = ACTIVITY_TYPES.map((name) => ({
  value: `activity-${name}`,
  label: name,
  icon: ACTIVITY_ICONS[name],
  ...CATEGORY_ICON_STYLE,
  href: `/search?category=activities&subcategory=${encodeURIComponent(name)}`,
}));

const EXPLORE_LINKS = [
  { label: "Trekking in Nepal", href: "/search?category=trekking" },
  { label: "Peak climbing", href: "/search?category=peak_climbing" },
  { label: "Expeditions", href: "/search?category=expedition" },
  { label: "Tours in Kathmandu", href: "/search?category=tours&subcategory=Kathmandu" },
  { label: "Tours in Pokhara", href: "/search?category=tours&subcategory=Pokhara" },
  { label: "Heli tours", href: "/heli-tour" },
  { label: "Guide & porter hiring", href: "/guides" },
  { label: "Transport & car rental", href: "/car-rentals" },
] as const;

const WHY_TRIPSHOR = [
  {
    icon: ShieldCheckIcon,
    title: "Verified local operators",
    description:
      "Every vendor is reviewed and approved before their experiences go live.",
  },
  {
    icon: BadgePercentIcon,
    title: "Best price, no markup surprises",
    description:
      "Book direct from local operators with transparent, all-in pricing.",
  },
  {
    icon: CalendarCheckIcon,
    title: "Free cancellation",
    description:
      "Plans change — cancel eligible bookings for a full refund, hassle-free.",
  },
  {
    icon: HeadsetIcon,
    title: "Local support, 7 days a week",
    description:
      "Real humans in Nepal ready to help before, during, and after your trip.",
  },
];

export default function Home({ loaderData }: Route.ComponentProps) {
  const { featured, wishlistedIds, regionCounts, recentlyViewed } = loaderData;
  const wishlistedSet = new Set(wishlistedIds);
  const carouselRef = useRef<HTMLDivElement>(null);
  const currency = useCurrency();

  function scrollCarousel(dir: 1 | -1) {
    carouselRef.current?.scrollBy({ left: dir * 320, behavior: "smooth" });
  }

  return (
    <div>
      <section className="relative overflow-hidden border-b bg-gradient-to-b from-orange-50/70 to-white dark:from-gray-900 dark:to-gray-950">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:py-20 lg:grid-cols-2 lg:gap-16">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-gray-50 sm:text-5xl">
              Let&apos;s go! The{" "}
              <span className="text-orange-600">adventure</span> is waiting
              for you
            </h1>
            <p className="mt-4 max-w-md text-gray-600 dark:text-gray-400">
              Book your next adventure with trusted local guides and
              operators — trekking, tours, transport, hotels, and more
              across Nepal.
            </p>

            <Form
              method="get"
              action="/search"
              className="mt-6 flex max-w-md gap-2"
            >
              <Input
                name="q"
                placeholder="Where in Nepal do you want to go?"
                className="h-11 bg-white"
              />
              <Button type="submit" className="h-11">
                Search
              </Button>
            </Form>
          </div>

          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="aspect-[4/3] overflow-hidden rounded-3xl shadow-xl">
              <img
                src="/hero-jump.png"
                alt="Trekker leaping out of a phone showing the Himalayas"
                className="h-full w-full object-cover object-[75%_center]"
              />
            </div>

            <div className="absolute -left-4 top-6 hidden items-center gap-2 rounded-xl bg-white px-3 py-2 shadow-lg sm:flex dark:bg-gray-900">
              <HomeIcon className="h-4 w-4 text-indigo-600" />
              <span className="text-xs font-medium">Hotel Booking</span>
            </div>
            <div className="absolute -right-4 top-16 hidden items-center gap-2 rounded-xl bg-white px-3 py-2 shadow-lg sm:flex dark:bg-gray-900">
              <HelicopterIcon className="h-4 w-4 text-sky-600" />
              <span className="text-xs font-medium">Heli Tours</span>
            </div>
            <div className="absolute -left-4 bottom-16 hidden items-center gap-2 rounded-xl bg-white px-3 py-2 shadow-lg sm:flex dark:bg-gray-900">
              <CarIcon className="h-4 w-4 text-amber-600" />
              <span className="text-xs font-medium">Car Rentals</span>
            </div>
            <div className="absolute -right-4 bottom-6 hidden items-center gap-2 rounded-xl bg-white px-3 py-2 shadow-lg sm:flex dark:bg-gray-900">
              <HeadsetIcon className="h-4 w-4 text-orange-600" />
              <span className="text-xs font-medium">24/7 Support</span>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-8">
        <Link
          to="/trip-planner"
          className="flex flex-col items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-orange-600 to-amber-600 px-6 py-5 text-white shadow-sm transition-opacity hover:opacity-95 sm:flex-row"
        >
          <div>
            <p className="font-semibold">✨ New: Tripshor AI Trip Planner</p>
            <p className="text-sm text-orange-50">
              Tell us your budget and dates — get a personalized day-by-day Nepal itinerary in seconds.
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-white px-4 py-2 text-sm font-semibold text-orange-700">
            Plan my trip
          </span>
        </Link>
      </section>

      <nav className="mx-auto grid max-w-6xl grid-cols-3 gap-3 px-4 py-6 sm:grid-cols-7">
        {[...FEATURED_CATEGORIES, HOTELS_TILE, FLIGHTS_TILE].map((c) => (
          <Link
            key={c.value}
            to={c.href}
            className="flex flex-col items-center gap-2 rounded-2xl border px-2 py-4 text-center transition-shadow hover:shadow-md"
          >
            <span
              className={`flex h-11 w-11 items-center justify-center rounded-full ${c.bg}`}
            >
              <c.icon className={`h-5 w-5 ${c.fg}`} />
            </span>
            <span className="text-xs font-medium leading-tight sm:text-sm">
              {c.label}
            </span>
          </Link>
        ))}

        <Dialog>
          <DialogTrigger asChild>
            <button
              type="button"
              className="flex flex-col items-center gap-2 rounded-2xl border px-2 py-4 text-center transition-shadow hover:shadow-md"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gray-900 dark:bg-gray-100">
                <GridIcon className="h-5 w-5 text-white dark:text-gray-900" />
              </span>
              <span className="text-xs font-medium leading-tight sm:text-sm">All</span>
            </button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-4xl">
            <DialogHeader>
              <DialogTitle>All categories</DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-3 gap-3 pt-2 sm:grid-cols-5 lg:grid-cols-6">
              {[...QUICK_CATEGORIES, HOTELS_TILE, FLIGHTS_TILE, ...ACTIVITY_TILES].map((c) => (
                <Link
                  key={c.value}
                  to={c.href}
                  className="flex flex-col items-center gap-2 rounded-2xl border px-2 py-4 text-center transition-shadow hover:shadow-md"
                >
                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-full ${c.bg}`}
                  >
                    <c.icon className={`h-5 w-5 ${c.fg}`} />
                  </span>
                  <span className="text-xs font-medium leading-tight sm:text-sm">
                    {c.label}
                  </span>
                </Link>
              ))}
            </div>
          </DialogContent>
        </Dialog>
      </nav>

      {recentlyViewed.length > 0 ? (
        <section className="mx-auto max-w-6xl px-4 py-10">
          <h2 className="mb-5 text-xl font-semibold sm:text-2xl">
            Continue planning your trip
          </h2>
          <div className="flex gap-4 overflow-x-auto scroll-smooth pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {recentlyViewed.map((pkg) => (
              <Link
                key={pkg.id}
                to={`/packages/${pkg.slug}`}
                className="flex w-80 flex-none gap-3 rounded-xl border p-3 transition-shadow hover:shadow-md sm:w-96"
              >
                <div className="h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-800">
                  {pkg.coverImageUrl ? (
                    <img src={pkg.coverImageUrl} alt={pkg.title} className="h-full w-full object-cover" loading="lazy" />
                  ) : null}
                </div>
                <div className="min-w-0 flex-1">
                  {pkg.duration ? (
                    <p className="text-[11px] font-semibold tracking-wide text-gray-500 uppercase">{pkg.duration}</p>
                  ) : null}
                  <p className="mt-0.5 line-clamp-2 text-sm font-semibold text-gray-900 dark:text-gray-50">{pkg.title}</p>
                  <p className="mt-0.5 text-xs text-gray-500">{pkg.destination}</p>
                  <div className="mt-1.5 flex items-center justify-between">
                    {pkg.ratingCount > 0 ? (
                      <span className="flex items-center gap-1 text-xs font-medium text-gray-700 dark:text-gray-300">
                        <StarIcon className="h-3.5 w-3.5 fill-orange-500 text-orange-500" />
                        {(pkg.ratingAvg / 100).toFixed(1)} ({pkg.ratingCount})
                      </span>
                    ) : (
                      <span />
                    )}
                    <span className="text-sm font-semibold text-gray-900 dark:text-gray-50">
                      From {formatPrice(pkg.basePriceCents, currency)}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="mb-5 text-xl font-semibold sm:text-2xl">
          Where to next?
        </h2>
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
          {REGION_HIGHLIGHTS.map((r, i) => (
            <Link key={r.name} to={`/search?${r.query}`} className="group block">
              <div className="aspect-[4/3] overflow-hidden rounded-lg">
                <img
                  src={r.image}
                  alt={r.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <h3 className="mt-3 text-sm font-bold text-gray-900 dark:text-gray-50 sm:text-base">
                {r.name}
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 sm:text-sm">
                {regionCounts[i]} {regionCounts[i] === 1 ? "package" : "packages"}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Popular trekking packages</h2>
          {featured.length > 0 ? (
            <div className="hidden gap-2 sm:flex">
              <button
                type="button"
                aria-label="Scroll left"
                onClick={() => scrollCarousel(-1)}
                className="flex h-8 w-8 items-center justify-center rounded-full border hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                <ChevronDownIcon className="h-4 w-4 rotate-90" />
              </button>
              <button
                type="button"
                aria-label="Scroll right"
                onClick={() => scrollCarousel(1)}
                className="flex h-8 w-8 items-center justify-center rounded-full border hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                <ChevronDownIcon className="h-4 w-4 -rotate-90" />
              </button>
            </div>
          ) : null}
        </div>
        {featured.length === 0 ? (
          <p className="text-gray-500">No packages published yet.</p>
        ) : (
          <div
            ref={carouselRef}
            className="flex gap-4 overflow-x-auto scroll-smooth pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {featured.map((pkg) => (
              <div key={pkg.id} className="w-44 flex-none sm:w-56">
                <PackageCard pkg={pkg} wishlisted={wishlistedSet.has(pkg.id)} />
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="rounded-2xl border bg-gray-50 px-6 py-10 text-center dark:bg-gray-900/40 sm:px-12">
          <h2 className="text-xl font-semibold sm:text-2xl">Mobile</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-gray-600 dark:text-gray-400">
            The Tripshor app is on its way — book treks, tours and transport from your phone soon.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
            <div className="relative">
              <span className="absolute -top-2.5 -right-2.5 rounded-full bg-orange-600 px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap text-white shadow">
                Coming Soon
              </span>
              <div className="flex items-center gap-2.5 rounded-xl border bg-white px-4 py-2.5 opacity-70 dark:bg-gray-950">
                <AppleIcon className="h-7 w-7" />
                <div className="text-left leading-tight">
                  <p className="text-[10px] text-gray-500">Download on the</p>
                  <p className="text-sm font-semibold">App Store</p>
                </div>
              </div>
            </div>
            <div className="relative">
              <span className="absolute -top-2.5 -right-2.5 rounded-full bg-orange-600 px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap text-white shadow">
                Coming Soon
              </span>
              <div className="flex items-center gap-2.5 rounded-xl border bg-white px-4 py-2.5 opacity-70 dark:bg-gray-950">
                <GooglePlayIcon className="h-7 w-7" />
                <div className="text-left leading-tight">
                  <p className="text-[10px] text-gray-500">Get it on</p>
                  <p className="text-sm font-semibold">Google Play</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t bg-gray-50 px-4 py-12 dark:bg-gray-900/40">
        <div className="mx-auto max-w-6xl">
          <h2 className="mb-8 text-center text-xl font-semibold sm:text-2xl">
            Why choose Tripshor
          </h2>
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_TRIPSHOR.map((item) => (
              <div key={item.title} className="text-center">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-orange-100 text-orange-600 dark:bg-orange-900/30">
                  <item.icon className="h-6 w-6" />
                </div>
                <h3 className="font-semibold">{item.title}</h3>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="text-xl font-semibold sm:text-2xl">
          Explore more on Tripshor
        </h2>
        <h3 className="mt-6 mb-3 text-sm font-semibold text-gray-500">
          Things to do
        </h3>
        <div className="flex flex-wrap gap-3">
          {EXPLORE_LINKS.map((item, i) => (
            <Link
              key={item.href}
              to={item.href}
              className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors hover:border-orange-300 hover:bg-orange-50 dark:hover:bg-gray-800"
            >
              <span className="rounded border border-orange-300 bg-orange-50 px-1.5 py-0.5 text-xs font-medium text-orange-700 dark:bg-orange-900/20 dark:text-orange-400">
                {i + 1}
              </span>
              {item.label}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
