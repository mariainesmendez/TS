import { Link } from "react-router";
import type { Route } from "./+types/guides";
import { Button } from "~/components/ui/button";
import { Card, CardContent } from "~/components/ui/card";
import { CompassIcon, MountainFlagIcon, MountainIcon } from "~/components/icons";
import { buildMeta, jsonLdMeta, SITE_URL } from "~/lib/seo";

const CATEGORIES = [
  {
    slug: "tour-guide",
    label: "Tour Guide",
    icon: CompassIcon,
    description: "Sightseeing & day tours in Kathmandu, Pokhara, Chitwan & more",
  },
  {
    slug: "trekking-guide",
    label: "Trekking Guide",
    icon: MountainIcon,
    description: "Licensed guides for Everest, Annapurna, Manaslu & every trekking region",
  },
  {
    slug: "climbing-guide",
    label: "Climbing Guide",
    icon: MountainFlagIcon,
    description: "Certified guides for peak climbing & expeditions",
  },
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
      <div className="mb-8 flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-2xl">
          <h1 className="text-2xl font-bold sm:text-3xl">Guide &amp; Porter Hiring in Nepal</h1>
          <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-400">
            Hire a verified local guide or porter for your trip in Nepal — tour guides for
            sightseeing, licensed trekking guides for the mountains, and certified climbing guides
            for peak climbing and expeditions. Browse male and female guides by category below.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link to="/guides/apply">Become a Guide or Porter</Link>
        </Button>
      </div>

      <div className="mb-10 grid gap-4 sm:grid-cols-3">
        {CATEGORIES.map((c) => {
          const Icon = c.icon;
          return (
            <Link key={c.slug} to={`/guides/category/${c.slug}`}>
              <Card className="h-full transition-shadow hover:shadow-lg">
                <CardContent className="p-5">
                  <Icon className="h-6 w-6 text-orange-600" />
                  <h2 className="mt-3 font-semibold">{c.label}</h2>
                  <p className="mt-1 text-sm text-gray-500">{c.description}</p>
                  <p className="mt-3 text-sm font-medium text-orange-600">
                    See male &amp; female guides &rarr;
                  </p>
                </CardContent>
              </Card>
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
