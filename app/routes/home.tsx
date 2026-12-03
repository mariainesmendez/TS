import { Link, Form } from "react-router";
import type { Route } from "./+types/home";
import { listPackages } from "~/lib/packages.server";
import { DESTINATION_HIGHLIGHTS, CATEGORIES } from "~/lib/constants";
import { PackageCard } from "~/components/package-card";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import {
  CompassIcon,
  MountainIcon,
  MountainFlagIcon,
  MapIcon,
  FootprintsIcon,
  CarIcon,
  UsersIcon,
  ShieldCheckIcon,
  BadgePercentIcon,
  HeadsetIcon,
  CalendarCheckIcon,
} from "~/components/icons";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Tripshor — Trekking, climbing & expeditions in the Himalaya" },
    {
      name: "description",
      content:
        "Book trekking, peak climbing, expeditions, tours, and guide & porter hiring with trusted local operators across Nepal, Tibet, Bhutan, and India.",
    },
  ];
}

export async function loader() {
  const featured = await listPackages();
  return { featured };
}

const CATEGORY_ICONS = {
  Mountain: MountainIcon,
  MountainFlag: MountainFlagIcon,
  Compass: CompassIcon,
  Map: MapIcon,
  Footprints: FootprintsIcon,
  Car: CarIcon,
  Users: UsersIcon,
} as const;

const CATEGORY_STYLES: Record<string, { bg: string; fg: string }> = {
  trekking: { bg: "bg-orange-100 dark:bg-orange-900/30", fg: "text-orange-600 dark:text-orange-400" },
  peak_climbing: { bg: "bg-red-100 dark:bg-red-900/30", fg: "text-red-600 dark:text-red-400" },
  expedition: { bg: "bg-purple-100 dark:bg-purple-900/30", fg: "text-purple-600 dark:text-purple-400" },
  tours: { bg: "bg-blue-100 dark:bg-blue-900/30", fg: "text-blue-600 dark:text-blue-400" },
  hiking: { bg: "bg-green-100 dark:bg-green-900/30", fg: "text-green-600 dark:text-green-400" },
  vehicles: { bg: "bg-amber-100 dark:bg-amber-900/30", fg: "text-amber-600 dark:text-amber-400" },
  guide_porter: { bg: "bg-cyan-100 dark:bg-cyan-900/30", fg: "text-cyan-600 dark:text-cyan-400" },
};

const QUICK_CATEGORIES = CATEGORIES.map((c) => ({
  value: c.value,
  label: c.label,
  icon: CATEGORY_ICONS[c.icon],
  ...CATEGORY_STYLES[c.value],
}));

function AllCategoriesIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className}>
      <circle cx="7" cy="7" r="3.5" fill="#ea580c" />
      <circle cx="17" cy="7" r="3.5" fill="#fb923c" />
      <circle cx="7" cy="17" r="3.5" fill="#fdba74" />
      <circle cx="17" cy="17" r="3.5" fill="#ea580c" />
    </svg>
  );
}

const EXPLORE_LINKS = [
  { label: "Things to do in Nepal", href: "/search?destination=Nepal" },
  { label: "Things to do in Tibet", href: "/search?destination=Tibet" },
  { label: "Things to do in Bhutan", href: "/search?destination=Bhutan" },
  { label: "Things to do in India", href: "/search?destination=India" },
  { label: "Trekking in the Himalaya", href: "/search?category=trekking" },
  { label: "Peak climbing", href: "/search?category=peak_climbing" },
  { label: "Expeditions", href: "/search?category=expedition" },
  { label: "Guide & porter hiring", href: "/search?category=guide_porter" },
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
  const { featured } = loaderData;

  return (
    <div>
      <section className="relative overflow-hidden border-b">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1710705198309-d616d0b7abff?w=2000&q=80&auto=format&fit=crop"
            alt="Himalayan mountain range at sunrise"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/60" />
        </div>

        <div className="relative px-4 py-20 text-center text-white sm:py-28">
          <h1 className="text-3xl font-bold tracking-tight drop-shadow sm:text-5xl">
            Trekking, climbing & expeditions in the Himalaya
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-white/90 drop-shadow">
            Book your next adventure with trusted local guides and operators.
          </p>

          <Form
            method="get"
            action="/search"
            className="mx-auto mt-6 flex max-w-md gap-2"
          >
            <Input
              name="q"
              placeholder="Where do you want to go?"
              className="h-11 bg-white text-black"
            />
            <Button type="submit" className="h-11">
              Search
            </Button>
          </Form>
        </div>
      </section>

      <nav className="mx-auto grid max-w-6xl grid-cols-4 gap-3 px-4 py-6 md:grid-cols-8">
        {QUICK_CATEGORIES.map((c) => (
          <Link
            key={c.value}
            to={`/search?category=${c.value}`}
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
        <Link
          to="/search"
          className="flex flex-col items-center gap-2 rounded-2xl border px-2 py-4 text-center transition-shadow hover:shadow-md"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800">
            <AllCategoriesIcon className="h-5 w-5" />
          </span>
          <span className="text-xs font-medium leading-tight sm:text-sm">
            All
          </span>
        </Link>
      </nav>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="mb-5 text-xl font-semibold sm:text-2xl">
          Where to next?
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {DESTINATION_HIGHLIGHTS.map((d) => (
            <Link
              key={d.name}
              to={`/search?destination=${encodeURIComponent(d.name)}`}
              className="group relative block aspect-[4/3] overflow-hidden rounded-xl"
            >
              <img
                src={d.image}
                alt={d.name}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
              <div className="absolute bottom-0 left-0 p-4 text-white">
                <h3 className="text-lg font-semibold">{d.name}</h3>
                <p className="text-sm text-white/85">{d.tagline}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10">
        <h2 className="mb-4 text-xl font-semibold">Featured packages</h2>
        {featured.length === 0 ? (
          <p className="text-gray-500">No packages published yet.</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {featured.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} />
            ))}
          </div>
        )}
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
