import { Link } from "react-router";
import type { Route } from "./+types/guides.category.$slug";
import { listApprovedGuidesByCategory } from "~/lib/guides.server";
import { r2PublicUrl } from "~/lib/images.server";
import { Card, CardContent } from "~/components/ui/card";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { UsersIcon } from "~/components/icons";
import { ImagePlaceholder } from "~/components/image-placeholder";
import { buildMeta, jsonLdMeta, SITE_URL } from "~/lib/seo";

const CATEGORY_CONTENT = {
  "tour-guide": {
    value: "tour_guide" as const,
    heading: "Tour Guides in Nepal",
    title: "Hire a Tour Guide in Nepal — Kathmandu, Pokhara & Chitwan | Tripshor",
    description:
      "Book a verified local tour guide for sightseeing and day tours in Kathmandu, Pokhara, Chitwan, Lumbini and beyond. Male and female guides, transparent daily rates.",
    intro:
      "Tripshor's tour guides lead sightseeing trips, cultural tours, and day excursions across Nepal's cities and valleys — Kathmandu's heritage sites, Pokhara's lakeside, Chitwan's jungle safaris, and Lumbini's pilgrimage circuit. Every guide is verified by Tripshor before being listed.",
    faqs: [
      {
        q: "How much does a tour guide cost in Nepal?",
        a: "Local tour guides in Nepal typically charge USD 20–40 per day depending on the city, group size, and language. Rates are shown on each guide's profile.",
      },
      {
        q: "Can I book a female tour guide in Nepal?",
        a: "Yes. Use the Female Guides section below to browse and contact female tour guides directly — popular with solo female travelers, families, and women-only groups.",
      },
    ],
  },
  "trekking-guide": {
    value: "trekking_guide" as const,
    heading: "Trekking Guides in Nepal",
    title: "Hire a Licensed Trekking Guide in Nepal | Tripshor",
    description:
      "Hire a licensed trekking guide for Everest Base Camp, Annapurna Circuit, Manaslu, Langtang and more. Verified male and female guides with transparent daily rates.",
    intro:
      "Since April 2023, Nepal requires foreign trekkers to hire a licensed guide in most conservation areas and restricted regions (Manaslu, Upper Mustang, Kanchenjunga, Tsum Valley). Even where it isn't strictly enforced — such as the Khumbu/Everest region — a licensed guide adds safety, route knowledge, and logistics support. Every trekking guide listed on Tripshor is verified before approval.",
    faqs: [
      {
        q: "Do I need a guide to trek in Nepal?",
        a: "Nepal's Tourism Board made licensed guides mandatory for most trekking regions from April 2023, with restricted areas like Manaslu, Upper Mustang, and Kanchenjunga enforcing it strictly. The Khumbu (Everest) region operates under separate local rules. Check current requirements for your specific route before you go.",
      },
      {
        q: "What's the difference between a guide and a porter?",
        a: "A licensed trekking guide handles navigation, permits, safety, and teahouse logistics. A porter carries your pack and gear. A porter-guide combines both roles. Most trekkers on long or high-altitude routes hire a guide, and add a porter if they don't want to carry a full pack.",
      },
      {
        q: "How much does a trekking guide cost per day in Nepal?",
        a: "Licensed trekking guides typically charge USD 25–45 per day depending on the route and experience level, usually including their own food, lodging, and insurance. Porters run USD 18–30 per day. Exact rates are listed on each guide's profile.",
      },
    ],
  },
  "climbing-guide": {
    value: "climbing_guide" as const,
    heading: "Climbing & Expedition Guides in Nepal",
    title: "Hire a Climbing & Expedition Guide in Nepal | Tripshor",
    description:
      "Book certified climbing guides for peak climbing and expeditions in Nepal — Island Peak, Mera Peak, and beyond. Verified male and female guides.",
    intro:
      "Peak climbing and expeditions in Nepal require a certified climbing guide with technical mountaineering experience, not just a standard trekking guide. Tripshor's climbing guides are verified for their certification, expedition history, and the peaks they're experienced on.",
    faqs: [
      {
        q: "Do I need a certified guide for peak climbing in Nepal?",
        a: "Yes. Peak climbing permits in Nepal require a licensed climbing guide, and most insurance policies for high-altitude climbing require one too. Look for guides with IFMGA or NMA-recognized certification and relevant peak experience.",
      },
      {
        q: "How much does a climbing guide cost in Nepal?",
        a: "Certified climbing guides typically charge USD 35–70+ per day depending on the peak, technical difficulty, and the guide's certification level — higher than standard trekking guide rates because of the technical skill and equipment involved.",
      },
    ],
  },
} as const;

type CategorySlug = keyof typeof CATEGORY_CONTENT;

function isCategorySlug(slug: string): slug is CategorySlug {
  return slug in CATEGORY_CONTENT;
}

export function meta({ loaderData }: Route.MetaArgs) {
  if (!loaderData) return [{ title: "Tripshor" }];
  const { content } = loaderData;
  return [
    ...buildMeta({
      title: content.title,
      description: content.description,
      path: `/guides/category/${loaderData.slug}`,
    }),
    jsonLdMeta([
      {
        "@context": "https://schema.org",
        "@type": "Service",
        serviceType: content.heading,
        provider: { "@type": "Organization", name: "Tripshor", url: SITE_URL },
        areaServed: { "@type": "Country", name: "Nepal" },
        url: `${SITE_URL}/guides/category/${loaderData.slug}`,
      },
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: content.faqs.map((f: { q: string; a: string }) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Guides", item: `${SITE_URL}/guides` },
          { "@type": "ListItem", position: 2, name: content.heading, item: `${SITE_URL}/guides/category/${loaderData.slug}` },
        ],
      },
    ]),
  ];
}

export async function loader({ params }: Route.LoaderArgs) {
  const slug = params.slug ?? "";
  if (!isCategorySlug(slug)) {
    throw new Response("Not found", { status: 404 });
  }
  const content = CATEGORY_CONTENT[slug];
  const guides = await listApprovedGuidesByCategory(content.value);
  const withUrls = guides.map((g) => ({ ...g, photoUrl: r2PublicUrl(g.photoKey) }));

  return {
    slug,
    content,
    maleGuides: withUrls.filter((g) => g.gender === "male"),
    femaleGuides: withUrls.filter((g) => g.gender === "female"),
  };
}

const TYPE_LABELS: Record<string, string> = {
  guide: "Guide",
  porter: "Porter",
  guide_porter: "Guide + Porter",
};

function GuideGrid({ guides }: { guides: any[] }) {
  if (guides.length === 0) {
    return (
      <p className="rounded-xl border bg-gray-50 px-4 py-8 text-center text-sm text-gray-500 dark:bg-gray-900/40">
        No guides listed in this group yet.
      </p>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
      {guides.map((g: any) => (
        <Link key={g.id} to={`/guides/${g.slug ?? g.id}`}>
          <Card className="h-full overflow-hidden transition-shadow hover:shadow-lg">
            <div className="aspect-square w-full overflow-hidden bg-gray-100">
              {g.photoUrl ? (
                <img src={g.photoUrl} alt={g.name} className="h-full w-full object-cover" loading="lazy" />
              ) : (
                <ImagePlaceholder logoClassName="h-8" />
              )}
            </div>
            <CardContent className="space-y-1.5 p-3">
              <Badge variant="secondary" className="text-xs">
                {TYPE_LABELS[g.type]}
              </Badge>
              <h3 className="font-semibold">{g.name}</h3>
              <p className="line-clamp-2 text-xs text-gray-500">{g.expertise}</p>
              <p className="text-xs text-gray-400">{g.languages}</p>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
}

export default function GuideCategory({ loaderData }: Route.ComponentProps) {
  const { content, maleGuides, femaleGuides } = loaderData;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <nav className="mb-4 flex items-center gap-1.5 text-xs text-gray-500">
        <Link to="/guides" className="hover:underline">
          Guide &amp; Porter Hiring
        </Link>
        <span>/</span>
        <span className="text-gray-700 dark:text-gray-300">{content.heading}</span>
      </nav>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-2xl">
          <h1 className="text-2xl font-bold sm:text-3xl">{content.heading}</h1>
          <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-400">
            {content.intro}
          </p>
        </div>
        <Button asChild variant="outline">
          <Link to="/guides/apply">Become a Guide or Porter</Link>
        </Button>
      </div>

      <section className="mb-10">
        <h2 className="mb-4 text-lg font-semibold">Male Guides</h2>
        <GuideGrid guides={maleGuides} />
      </section>

      <section className="mb-10">
        <h2 className="mb-4 text-lg font-semibold">Female Guides</h2>
        <GuideGrid guides={femaleGuides} />
      </section>

      <section className="rounded-2xl border bg-gray-50 p-6 dark:bg-gray-900/40">
        <h2 className="mb-4 text-lg font-semibold">Frequently asked questions</h2>
        <div className="space-y-4">
          {content.faqs.map((f) => (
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
