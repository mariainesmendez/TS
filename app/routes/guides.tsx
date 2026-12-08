import { Link } from "react-router";
import type { Route } from "./+types/guides";
import { Button } from "~/components/ui/button";
import {
  CompassIcon,
  MountainFlagIcon,
  MountainIcon,
  ShieldCheckIcon,
  UsersIcon,
  CheckIcon,
} from "~/components/icons";
import { buildMeta, jsonLdMeta, SITE_URL } from "~/lib/seo";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1551632811-561732d1e306?w=1600&q=80&auto=format&fit=crop";

const CATEGORIES = [
  {
    slug: "tour-guide",
    label: "Tour Guide",
    icon: CompassIcon,
    description: "Sightseeing & day tours in Kathmandu, Pokhara, Chitwan & more",
    image:
      "https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=800&q=80&auto=format&fit=crop",
  },
  {
    slug: "trekking-guide",
    label: "Trekking Guide",
    icon: MountainIcon,
    description: "Licensed guides for Everest, Annapurna, Manaslu & every trekking region",
    image:
      "https://images.unsplash.com/photo-1483728642387-6c3bdd6c93e5?w=800&q=80&auto=format&fit=crop",
  },
  {
    slug: "climbing-guide",
    label: "Climbing Guide",
    icon: MountainFlagIcon,
    description: "Certified guides for peak climbing & expeditions",
    image:
      "https://images.unsplash.com/photo-1486870591958-9b9d0d1dda99?w=800&q=80&auto=format&fit=crop",
  },
] as const;

const TRUST_POINTS = [
  { icon: ShieldCheckIcon, label: "Manually verified profiles" },
  { icon: CheckIcon, label: "Licensed & certified guides" },
  { icon: UsersIcon, label: "Male & female guides, by category" },
] as const;

const FAQS = [
  {
    q: "Do I need a guide to trek in Nepal?",
    a: "Nepal's Tourism Board made licensed guides mandatory for most trekking regions from April 2023, with restricted areas like Manaslu, Upper Mustang, and Kanchenjunga enforcing it strictly. Rules are applied inconsistently by region, so check current requirements for your specific route.",
  },
  {
    q: "What's the difference between a guide and a porter?",
    a: "A licensed guide handles navigation, permits, safety, and logistics. A porter carries your pack and gear. A porter-guide combines both roles in one hire.",
  },
  {
    q: "Can I hire a female guide or porter in Nepal?",
    a: "Yes. Every guide category on Tripshor lists male and female guides separately, so solo women, families, and women-only groups can choose directly.",
  },
  {
    q: "How are Tripshor's guides and porters verified?",
    a: "Every guide and porter applies through Tripshor and is manually reviewed — including experience, languages, and areas of expertise — before their profile goes live.",
  },
] as const;

export function meta() {
  return [
    ...buildMeta({
      title: "Hire a Guide or Porter in Nepal — Tour, Trekking & Climbing | Tripshor",
      description:
        "Hire verified tour guides, licensed trekking guides, and certified climbing guides in Nepal. Browse male and female guides by category and book directly.",
      path: "/guides",
    }),
    jsonLdMeta({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQS.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    }),
  ];
}

export default function Guides() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <section className="relative mb-6 overflow-hidden rounded-2xl">
        <img
          src={HERO_IMAGE}
          alt="A trekking guide leading a hiker toward the Himalayas"
          className="h-56 w-full object-cover sm:h-72"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10" />
        <div className="absolute inset-0 flex flex-col justify-end p-5 sm:p-8">
          <h1 className="max-w-xl text-2xl font-bold text-white drop-shadow sm:text-4xl">
            Guide &amp; Porter Hiring in Nepal
          </h1>
          <p className="mt-2 max-w-xl text-sm text-white/90 drop-shadow sm:text-base">
            Tour guides for sightseeing, licensed trekking guides for the mountains, and certified
            climbing guides for expeditions — browse male and female guides by category.
          </p>
          <Button asChild className="mt-4 w-fit bg-white text-gray-900 hover:bg-white/90">
            <Link to="/guides/apply">Become a Guide or Porter</Link>
          </Button>
        </div>
      </section>

      <div className="mb-10 flex flex-wrap gap-x-6 gap-y-2 border-b pb-6 text-sm text-gray-600 dark:text-gray-400">
        {TRUST_POINTS.map((t) => {
          const Icon = t.icon;
          return (
            <span key={t.label} className="flex items-center gap-1.5">
              <Icon className="h-4 w-4 text-orange-600" />
              {t.label}
            </span>
          );
        })}
      </div>

      <h2 className="mb-4 text-xl font-semibold">Browse by category</h2>
      <div className="mb-10 grid gap-4 sm:grid-cols-3">
        {CATEGORIES.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.slug}
              to={`/guides/category/${c.slug}`}
              className="group relative block aspect-[4/3] overflow-hidden rounded-2xl"
            >
              <img
                src={c.image}
                alt={c.label}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/10" />
              <div className="absolute left-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow">
                <Icon className="h-4.5 w-4.5 text-orange-600" />
              </div>
              <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                <h3 className="text-lg font-semibold drop-shadow">{c.label}</h3>
                <p className="mt-1 text-xs text-white/85 drop-shadow sm:text-sm">
                  {c.description}
                </p>
                <p className="mt-2 text-xs font-medium text-white sm:text-sm">
                  See male &amp; female guides &rarr;
                </p>
              </div>
            </Link>
          );
        })}
      </div>

      <section className="rounded-2xl border bg-gray-50 p-6 dark:bg-gray-900/40">
        <h2 className="mb-4 text-lg font-semibold">Frequently asked questions</h2>
        <div className="space-y-4">
          {FAQS.map((f) => (
            <div key={f.q}>
              <h3 className="text-sm font-semibold">{f.q}</h3>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{f.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
