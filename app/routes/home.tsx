import { Link, Form } from "react-router";
import type { Route } from "./+types/home";
import { listPackages } from "~/lib/packages.server";
import { DESTINATIONS, CATEGORIES } from "~/lib/constants";
import { PackageCard } from "~/components/package-card";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Tripshor — Tours, activities & experiences" },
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

export default function Home({ loaderData }: Route.ComponentProps) {
  const { featured } = loaderData;

  return (
    <div>
      <section className="border-b bg-gradient-to-b from-orange-50 to-white px-4 py-16 text-center dark:from-gray-900 dark:to-gray-950">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Tours, activities & experiences
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-gray-600 dark:text-gray-400">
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
            className="h-11 bg-white"
          />
          <Button type="submit" className="h-11">
            Search
          </Button>
        </Form>

        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {DESTINATIONS.map((d) => (
            <Button key={d} asChild variant="outline" size="sm">
              <Link to={`/search?destination=${encodeURIComponent(d)}`}>
                {d}
              </Link>
            </Button>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10">
        <div className="mb-4 flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <Button key={c.value} asChild variant="secondary" size="sm">
              <Link to={`/search?category=${c.value}`}>{c.label}</Link>
            </Button>
          ))}
        </div>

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
    </div>
  );
}
