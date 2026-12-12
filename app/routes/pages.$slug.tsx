import type { Route } from "./+types/pages.$slug";
import { getPublishedPageBySlug } from "~/lib/pages.server";
import { r2PublicUrl } from "~/lib/images.server";
import { buildMeta, stripHtmlForDescription } from "~/lib/seo";
import { ImagePlaceholder } from "~/components/image-placeholder";

export function meta({ loaderData, params }: Route.MetaArgs) {
  if (!loaderData) return [{ title: "Tripshor" }];

  const { page } = loaderData;
  const description = page.content
    ? stripHtmlForDescription(page.content)
    : `${page.title} — Tripshor, Nepal's trekking, tours & travel marketplace.`;

  return buildMeta({
    title: `${page.title} — Tripshor`,
    description,
    path: `/${params.slug}`,
  });
}

export async function loader({ params }: Route.LoaderArgs) {
  const page = await getPublishedPageBySlug(params.slug);
  if (!page) throw new Response("Not found", { status: 404 });
  return { page: { ...page, featuredImageUrl: r2PublicUrl(page.featuredImageKey) } };
}

export default function PublicPage({ loaderData }: Route.ComponentProps) {
  const { page } = loaderData;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-3xl font-bold">{page.title}</h1>
      <div className="mt-6 h-64 w-full overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-800">
        {page.featuredImageUrl ? (
          <img src={page.featuredImageUrl} alt={page.title} className="h-full w-full object-cover" />
        ) : (
          <ImagePlaceholder logoClassName="h-12" />
        )}
      </div>
      <div
        className="mt-6 max-w-none text-sm leading-relaxed text-gray-700 [&_a]:text-orange-600 [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:border-gray-200 [&_blockquote]:pl-3 [&_blockquote]:italic [&_h2]:mt-4 [&_h2]:text-xl [&_h2]:font-bold [&_h3]:mt-3 [&_h3]:text-lg [&_h3]:font-semibold [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5 dark:text-gray-300"
        dangerouslySetInnerHTML={{ __html: page.content ?? "" }}
      />
    </div>
  );
}
