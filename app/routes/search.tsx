import { Form, Link } from "react-router";
import type { Route } from "./+types/search";
import { listPackages } from "~/lib/packages.server";
import { CATEGORIES, SUBCATEGORIES } from "~/lib/constants";
import { PackageCard } from "~/components/package-card";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { cn } from "~/lib/utils";
import { SearchIcon } from "~/components/icons";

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
  const hasFilters = category || subcategory || q;

  return (
    <div>
      <div className="border-b bg-white dark:bg-gray-950">
        <div className="mx-auto max-w-6xl px-4 py-5">
          <Form method="get" className="flex gap-2">
            {category && <input type="hidden" name="category" value={category} />}
            {subcategory && <input type="hidden" name="subcategory" value={subcategory} />}
            <div className="relative flex-1">
              <SearchIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                name="q"
                defaultValue={q}
                placeholder="Search trips, treks, tours..."
                className="h-11 pl-9"
              />
            </div>
            <Button type="submit" size="lg" className="h-11">
              Search
            </Button>
          </Form>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-6">
        <div className="flex flex-col gap-6 md:flex-row">
          <aside className="shrink-0 md:w-64">
            <div className="rounded-xl border bg-white p-4 dark:bg-gray-900">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-semibold">Categories</p>
                {hasFilters ? (
                  <Link to="/search" className="text-xs text-orange-600 hover:underline">
                    Clear
                  </Link>
                ) : null}
              </div>
              <ul className="space-y-1">
                <li>
                  <Link
                    to="/search"
                    className={cn(
                      "block rounded-md px-2.5 py-2 text-sm transition-colors",
                      !category
                        ? "bg-orange-50 font-medium text-orange-700 dark:bg-orange-950/40 dark:text-orange-400"
                        : "text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800",
                    )}
                  >
                    All categories
                  </Link>
                </li>
                {CATEGORIES.map((c) => {
                  const active = category === c.value;
                  const subs = SUBCATEGORIES[c.value];
                  return (
                    <li key={c.value}>
                      <Link
                        to={`/search?category=${c.value}`}
                        className={cn(
                          "block rounded-md px-2.5 py-2 text-sm transition-colors",
                          active
                            ? "bg-orange-50 font-medium text-orange-700 dark:bg-orange-950/40 dark:text-orange-400"
                            : "text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800",
                        )}
                      >
                        {c.label}
                      </Link>
                      {active && subs ? (
                        <ul className="mt-1 ml-3 space-y-0.5 border-l pl-3">
                          {subs.map((s) => (
                            <li key={s}>
                              <Link
                                to={`/search?category=${category}&subcategory=${encodeURIComponent(s)}`}
                                className={cn(
                                  "block rounded-md px-2 py-1.5 text-xs transition-colors",
                                  subcategory === s
                                    ? "font-medium text-orange-600"
                                    : "text-gray-500 hover:text-gray-800 dark:hover:text-gray-200",
                                )}
                              >
                                {s}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </div>
          </aside>

          <div className="min-w-0 flex-1">
            <p className="mb-4 text-sm text-gray-500">
              {results.length} package{results.length === 1 ? "" : "s"} found
            </p>

            {results.length === 0 ? (
              <p className="text-gray-500">No packages match your search.</p>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {results.map((pkg) => (
                  <PackageCard key={pkg.id} pkg={pkg} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
