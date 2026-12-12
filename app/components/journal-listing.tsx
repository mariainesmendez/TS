import { Link } from "react-router";
import { cn } from "~/lib/utils";
import { ImagePlaceholder } from "~/components/image-placeholder";

export type JournalPostCardData = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  featuredImageUrl: string | null;
  authorName: string | null;
  publishedAt: Date | string | null;
  categoryName?: string | null;
};

function formatDate(d: Date | string | null) {
  if (!d) return null;
  const date = typeof d === "string" ? new Date(d) : d;
  return date.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

export function JournalListing({
  heading,
  subheading,
  categories,
  activeCategorySlug,
  posts,
}: {
  heading: string;
  subheading?: string;
  categories: { name: string; slug: string }[];
  activeCategorySlug?: string;
  posts: JournalPostCardData[];
}) {
  return (
    <div>
      <section className="border-b bg-gray-50 px-4 py-12 text-center dark:bg-gray-900">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{heading}</h1>
        {subheading ? <p className="mx-auto mt-2 max-w-xl text-gray-500">{subheading}</p> : null}
      </section>

      <div className="mx-auto max-w-6xl px-4 py-8">
        {categories.length > 0 ? (
          <div className="mb-8 flex flex-wrap justify-center gap-2">
            <Link
              to="/journal"
              className={cn(
                "rounded-full border px-3 py-1.5 text-sm font-medium",
                !activeCategorySlug
                  ? "border-orange-600 bg-orange-600 text-white"
                  : "text-gray-600 hover:bg-gray-100",
              )}
            >
              All
            </Link>
            {categories.map((c) => (
              <Link
                key={c.slug}
                to={`/journal/category/${c.slug}`}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-sm font-medium",
                  activeCategorySlug === c.slug
                    ? "border-orange-600 bg-orange-600 text-white"
                    : "text-gray-600 hover:bg-gray-100",
                )}
              >
                {c.name}
              </Link>
            ))}
          </div>
        ) : null}

        {posts.length === 0 ? (
          <p className="text-center text-gray-500">No journal posts published yet.</p>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => (
              <Link
                key={p.id}
                to={`/journal/${p.slug}`}
                className="group overflow-hidden rounded-xl border bg-white dark:bg-gray-900"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-gray-100 dark:bg-gray-800">
                  {p.featuredImageUrl ? (
                    <img
                      src={p.featuredImageUrl}
                      alt={p.title}
                      className="h-full w-full object-cover transition-transform group-hover:scale-105"
                    />
                  ) : (
                    <ImagePlaceholder logoClassName="h-10" />
                  )}
                </div>
                <div className="p-4">
                  {p.categoryName ? (
                    <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-orange-600">
                      {p.categoryName}
                    </p>
                  ) : null}
                  <h2 className="font-semibold leading-snug group-hover:text-orange-600">
                    {p.title}
                  </h2>
                  {p.excerpt ? (
                    <p className="mt-1 line-clamp-2 text-sm text-gray-500">{p.excerpt}</p>
                  ) : null}
                  <p className="mt-2 text-xs text-gray-400">
                    {[p.authorName, formatDate(p.publishedAt)].filter(Boolean).join(" · ")}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
