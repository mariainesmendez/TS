import { Link } from "react-router";
import type { Route } from "./+types/journal.$slug";
import { getPublishedPostBySlug, journalCategoriesApi } from "~/lib/journal.server";
import { r2PublicUrl } from "~/lib/images.server";
import { ImagePlaceholder } from "~/components/image-placeholder";

export function meta({ loaderData }: Route.MetaArgs) {
  return [
    { title: loaderData ? `${loaderData.post.title} — Tripshor Journal` : "Tripshor" },
    { name: "description", content: loaderData?.post.excerpt ?? "" },
  ];
}

export async function loader({ params }: Route.LoaderArgs) {
  const post = await getPublishedPostBySlug(params.slug);
  if (!post) throw new Response("Not found", { status: 404 });

  const category = post.categoryId
    ? (await journalCategoriesApi.list()).find((c) => c.id === post.categoryId)
    : null;

  return {
    post: { ...post, featuredImageUrl: r2PublicUrl(post.featuredImageKey) },
    category: category ? { name: category.name, slug: category.slug } : null,
  };
}

function formatDate(d: Date | string | null) {
  if (!d) return null;
  const date = typeof d === "string" ? new Date(d) : d;
  return date.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

export default function JournalPost({ loaderData }: Route.ComponentProps) {
  const { post, category } = loaderData;

  return (
    <article>
      <div className="aspect-[21/9] w-full overflow-hidden bg-gray-100 dark:bg-gray-800">
        {post.featuredImageUrl ? (
          <img src={post.featuredImageUrl} alt={post.title} className="h-full w-full object-cover" />
        ) : (
          <ImagePlaceholder logoClassName="h-14" />
        )}
      </div>

      <div className="mx-auto max-w-3xl px-4 py-8">
        <Link to="/journal" className="text-sm text-gray-500 hover:underline">
          &larr; Back to Journal
        </Link>

        {category ? (
          <Link
            to={`/journal/category/${category.slug}`}
            className="mt-4 inline-block text-xs font-semibold uppercase tracking-wide text-orange-600"
          >
            {category.name}
          </Link>
        ) : null}

        <h1 className="mt-2 text-3xl font-bold">{post.title}</h1>
        <p className="mt-2 text-sm text-gray-400">
          {[post.authorName, formatDate(post.publishedAt)].filter(Boolean).join(" · ")}
        </p>

        <div
          className="mt-6 max-w-none text-sm leading-relaxed text-gray-700 [&_a]:text-orange-600 [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:border-gray-200 [&_blockquote]:pl-3 [&_blockquote]:italic [&_h2]:mt-4 [&_h2]:text-xl [&_h2]:font-bold [&_h3]:mt-3 [&_h3]:text-lg [&_h3]:font-semibold [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5 dark:text-gray-300"
          dangerouslySetInnerHTML={{ __html: post.content ?? "" }}
        />
      </div>
    </article>
  );
}
