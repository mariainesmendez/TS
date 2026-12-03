import { Form, Link } from "react-router";
import type { Route } from "./+types/search";
import { listPackages } from "~/lib/packages.server";
import { CATEGORIES, SUBCATEGORIES } from "~/lib/constants";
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
  const subcategory = url.searchParams.get("subcategory") ?? undefined;
  const q = url.searchParams.get("q") ?? "";

  const results = await listPackages({ destination, category, subcategory });
  const filtered = q
    ? results.filter((p) =>
        `${p.title} ${p.destination}`.toLowerCase().includes(q.toLowerCase()),
      )
    : results;

  return { results: filtered, destination, category, subcategory, q };
}

export default function Search({ loaderData }: Route.ComponentProps) {
  const { results, category, subcategory, q } = loaderData;
  const subcategoryOptions = category ? SUBCATEGORIES[category] : undefined;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Form method="get" className="mb-6 flex gap-2">
        <Input name="q" defaultValue={q} placeholder="Search..." />
        {category && <input type="hidden" name="category" value={category} />}
        {subcategory && <input type="hidden" name="subcategory" value={subcategory} />}
        <Button type="submit">Search</Button>
      </Form>

      <div className="mb-4 flex flex-wrap gap-2">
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
        {(category || subcategory || q) && (
          <Link
            to="/search"
            className={cn("ml-1 self-center text-sm text-gray-500 underline")}
          >
            Clear filters
          </Link>
        )}
      </div>

      {subcategoryOptions ? (
        <div className="mb-6 flex flex-wrap gap-2">
          {subcategoryOptions.map((s) => (
            <Button
              key={s}
              asChild
              size="sm"
              variant={subcategory === s ? "default" : "outline"}
              className="rounded-full"
            >
              <Link to={`/search?category=${category}&subcategory=${encodeURIComponent(s)}`}>
                {s}
              </Link>
            </Button>
          ))}
        </div>
      ) : null}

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
