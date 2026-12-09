import { Link } from "react-router";
import type { Route } from "./+types/about";
import { Button } from "~/components/ui/button";
import { PhoneIcon, MailIcon, ShieldCheckIcon } from "~/components/icons";
import { SUPPORT_PHONE, SUPPORT_PHONE_HREF, SUPPORT_EMAIL } from "~/components/site-footer";
import { buildMeta, jsonLdMeta, SITE_URL } from "~/lib/seo";

export function meta({}: Route.MetaArgs) {
  return [
    ...buildMeta({
      title: "About Tripshor — Nepal Travel Marketplace",
      description:
        "Tripshor connects travelers with verified local tour, trekking, transport, guide/porter, and hotel operators across Nepal. Learn how we vet every listing and support every booking.",
      path: "/about",
    }),
    jsonLdMeta({
      "@context": "https://schema.org",
      "@type": "AboutPage",
      url: `${SITE_URL}/about`,
      mainEntity: {
        "@type": "TravelAgency",
        name: "Tripshor",
        url: SITE_URL,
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
      },
    }),
  ];
}

export default function About() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-bold">About Tripshor</h1>
      <p className="mt-4 text-base leading-relaxed text-gray-700 dark:text-gray-300">
        Tripshor is a marketplace for booking tours, activities, transport,
        and stays directly from local operators in Nepal. We bring
        independent guides and small businesses online so travelers can
        discover and book real, local experiences with transparent pricing
        and no hidden markups.
      </p>
      <p className="mt-4 text-base leading-relaxed text-gray-700 dark:text-gray-300">
        Every vendor on Tripshor is reviewed before their listings go live,
        and bookings are backed by our customer support team. Guides and
        porters listed under our Guide &amp; Porter Hiring directory are
        verified before approval, consistent with Nepal&apos;s licensed-guide
        requirements for trekking in conservation and restricted areas.
      </p>

      <div className="mt-8 flex items-start gap-3 rounded-xl border bg-gray-50 p-4 dark:bg-gray-900">
        <ShieldCheckIcon className="mt-0.5 h-5 w-5 shrink-0 text-orange-600" />
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Have a question before you book, or need help with an existing
          booking? Our support team responds to every inquiry — reach us
          directly using the details below.
        </p>
      </div>

      <div className="mt-6 space-y-2 text-sm">
        <a
          href={`tel:${SUPPORT_PHONE_HREF}`}
          className="flex items-center gap-2 font-medium text-gray-900 hover:text-orange-600 dark:text-gray-100"
        >
          <PhoneIcon className="h-4 w-4" />
          {SUPPORT_PHONE}
        </a>
        <a
          href={`mailto:${SUPPORT_EMAIL}`}
          className="flex items-center gap-2 font-medium text-gray-900 hover:text-orange-600 dark:text-gray-100"
        >
          <MailIcon className="h-4 w-4" />
          {SUPPORT_EMAIL}
        </a>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Button asChild>
          <Link to="/search">Browse experiences</Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/vendor">Become a vendor</Link>
        </Button>
      </div>
    </div>
  );
}
