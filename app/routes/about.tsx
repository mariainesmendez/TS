import { Link } from "react-router";
import type { Route } from "./+types/about";
import { Button } from "~/components/ui/button";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "About Tripshor" },
    {
      name: "description",
      content:
        "Tripshor connects travelers with trusted local tour, activity, transport, and stay operators across Nepal.",
    },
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
        and bookings are backed by our customer support team.
      </p>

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
