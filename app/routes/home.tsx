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
  BusIcon,
  HomeIcon,
  ShieldCheckIcon,
  BadgePercentIcon,
  HeadsetIcon,
  CalendarCheckIcon,
} from "~/components/icons";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Tripshor — Tours, activities & experiences in Nepal" },
    {
      name: "description",
      content:
        "Book tours, activities, and experiences from trusted local operators on Tripshor.",
    },
  ];
}

export async function loader() {
  const featured = await listPackages();
  return { featured };
}

const CATEGORY_ICONS = {
  Compass: CompassIcon,
  Mountain: MountainIcon,
  Bus: BusIcon,
  Home: HomeIcon,
} as const;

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
            Tours, activities & experiences in Nepal
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-white/90 drop-shadow">
            Book your next adventure with trusted local operators.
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

      <section className="mx-auto max-w-6xl px-4 py-6">
        <div className="flex flex-wrap gap-3">
          {CATEGORIES.map((c) => {
            const Icon = CATEGORY_ICONS[c.icon];
            return (
              <Link
                key={c.value}
                to={`/search?category=${c.value}`}
                className="flex items-center gap-2 rounded-full border bg-white px-4 py-2 text-sm font-medium transition-colors hover:border-orange-300 hover:bg-orange-50 dark:bg-gray-900 dark:hover:bg-gray-800"
              >
                <Icon className="h-4 w-4 text-orange-600" />
                {c.label}
              </Link>
            );
          })}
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
    </div>
  );
}
