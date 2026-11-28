import { Form, Link } from "react-router";
import type { Route } from "./+types/search";
import { listPackages } from "~/lib/packages.server";
import { DESTINATIONS, CATEGORIES } from "~/lib/constants";
import { PackageCard } from "~/components/package-card";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { cn } from "~/lib/utils";

export function meta() {
  return [{ title: "Search — Tripshor" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const destination = url.searchParams.get("destination") ?? undefined;
  const category = url.searchParams.get("category") ?? undefined;
  const q = url.searchParams.get("q") ?? "";

  const results = await listPackages({ destination, category });
  const filtered = q
    ? results.filter((p) =>
        `${p.title} ${p.destination}`.toLowerCase().includes(q.toLowerCase()),
      )
    : results;

  return { results: filtered, destination, category, q };
}

export default function Search({ loaderData }: Route.ComponentProps) {
  const { results, destination, category, q } = loaderData;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Form method="get" className="mb-6 flex gap-2">
        <Input name="q" defaultValue={q} placeholder="Search..." />
        {destination && <input type="hidden" name="destination" value={destination} />}
        {category && <input type="hidden" name="category" value={category} />}
        <Button type="submit">Search</Button>
      </Form>

      <div className="mb-6 flex flex-wrap gap-2">
        {DESTINATIONS.map((d) => (
          <Button
            key={d}
            asChild
            size="sm"
            variant={destination === d ? "default" : "outline"}
          >
            <Link to={`/search?destination=${encodeURIComponent(d)}`}>{d}</Link>
          </Button>
        ))}
        <span className="mx-1 self-center text-gray-300">|</span>
        {CATEGORIES.map((c) => (
          <Button
            key={c.value}
            asChild
            size="sm"
            variant={category === c.value ? "default" : "outline"}
          >
            <Link to={`/search?category=${c.value}`}>{c.label}</Link>
          </Button>
        ))}
        {(destination || category || q) && (
          <Link
            to="/search"
            className={cn("ml-1 self-center text-sm text-gray-500 underline")}
          >
            Clear filters
          </Link>
        )}
      </div>

      <p className="mb-4 text-sm text-gray-500">
        {results.length} package{results.length === 1 ? "" : "s"} found
      </p>

      {results.length === 0 ? (
        <p className="text-gray-500">No packages match your search.</p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {results.map((pkg) => (
            <PackageCard key={pkg.id} pkg={pkg} />
          ))}
        </div>
      )}
    </div>
  );
}
