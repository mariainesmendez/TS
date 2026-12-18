import { Link, Form } from "react-router";
import { formatDistanceToNow } from "date-fns";
import type { Route } from "./+types/community";
import {
  listCommunityPosts,
  countCommunityPostsByCategory,
  listUserVotedTargetIds,
} from "~/lib/community.server";
import { COMMUNITY_CATEGORIES, communityCategoryLabel, isCommunityCategory } from "~/lib/community";
import { getSession } from "~/lib/session.server";
import { CommunityVoteButton } from "~/components/community-vote-button";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Badge } from "~/components/ui/badge";
import { MessageSquareIcon, EyeIcon, SearchIcon, PlusIcon } from "~/components/icons";
import { buildMeta, jsonLdMeta, SITE_URL, stripHtmlForDescription } from "~/lib/seo";

export function meta({ loaderData }: Route.MetaArgs) {
  const category = loaderData?.category;
  const categoryLabel = category ? communityCategoryLabel(category) : null;

  return [
    ...buildMeta({
      title: categoryLabel
        ? `${categoryLabel} — Nepal Travel Community | Tripshor`
        : "Nepal Travel Community — Ask Questions, Get Answers | Tripshor",
      description: categoryLabel
        ? `Questions and answers about ${categoryLabel.toLowerCase()} in Nepal, from fellow travelers and locals on Tripshor.`
        : "Ask about trekking, visas, transport, hotels and more in Nepal, and get answers from fellow travelers and locals. A free Q&A community by Tripshor.",
      path: category ? `/community?category=${category}` : "/community",
    }),
    jsonLdMeta({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Community", item: `${SITE_URL}/community` },
      ],
    }),
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const categoryParam = url.searchParams.get("category");
  const category = isCommunityCategory(categoryParam) ? categoryParam : undefined;
  const q = url.searchParams.get("q")?.trim() || undefined;
  const sort = url.searchParams.get("sort") === "top" ? "top" : "new";

  const session = await getSession(request);
  const [posts, categoryCounts] = await Promise.all([
    listCommunityPosts({ category, q, sort }),
    countCommunityPostsByCategory(),
  ]);

  const votedPostIds = session?.user
    ? await listUserVotedTargetIds(
        session.user.id,
        "post",
        posts.map((p) => p.id),
      )
    : new Set<string>();

  return {
    posts,
    categoryCounts: Object.fromEntries(categoryCounts),
    category: category ?? null,
    q: q ?? "",
    sort,
    signedIn: !!session?.user,
    votedPostIds: [...votedPostIds],
  };
}

export default function Community({ loaderData }: Route.ComponentProps) {
  const { posts, categoryCounts, category, q, sort, signedIn, votedPostIds } = loaderData;
  const votedSet = new Set(votedPostIds);
  const totalCount = Object.values(categoryCounts).reduce((a, b) => a + b, 0);

  return (
    <div>
      <section className="border-b bg-gray-50 dark:bg-gray-900/40">
        <div className="mx-auto max-w-6xl px-4 py-10">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Nepal Travel Community
          </h1>
          <p className="mt-2 max-w-2xl text-gray-500">
            Ask a question about trekking, visas, transport, hotels or anything else about
            traveling in Nepal, and get answers from other travelers and locals.
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Form method="get" className="flex flex-1 items-center gap-2">
              {category ? <input type="hidden" name="category" value={category} /> : null}
              <div className="relative flex-1">
                <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <Input
                  name="q"
                  defaultValue={q}
                  placeholder="Search questions..."
                  className="h-11 pl-9"
                />
              </div>
              <Button type="submit" variant="outline" className="h-11">
                Search
              </Button>
            </Form>
            <Button asChild className="h-11">
              <Link to={signedIn ? "/community/ask" : "/login?next=/community/ask"}>
                <PlusIcon className="h-4 w-4" />
                Ask a question
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-8 lg:grid-cols-[220px_1fr]">
        <aside className="space-y-1 lg:sticky lg:top-24 lg:self-start">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">
            Categories
          </p>
          <Link
            to="/community"
            className={`block rounded-md px-3 py-2 text-sm font-medium ${
              !category ? "bg-orange-50 text-orange-600 dark:bg-orange-950" : "hover:bg-gray-100 dark:hover:bg-gray-800"
            }`}
          >
            All topics <span className="text-gray-400">({totalCount})</span>
          </Link>
          {COMMUNITY_CATEGORIES.map((c) => (
            <Link
              key={c.value}
              to={`/community?category=${c.value}`}
              className={`block rounded-md px-3 py-2 text-sm font-medium ${
                category === c.value
                  ? "bg-orange-50 text-orange-600 dark:bg-orange-950"
                  : "hover:bg-gray-100 dark:hover:bg-gray-800"
              }`}
            >
              {c.label} <span className="text-gray-400">({categoryCounts[c.value] ?? 0})</span>
            </Link>
          ))}

          {!signedIn ? (
            <div className="mt-5 rounded-xl border bg-gray-50 p-4 dark:bg-gray-900/40">
              <p className="text-sm font-semibold">Join this forum</p>
              <p className="mt-1 text-sm text-gray-500">
                Sign up to ask questions, post answers, and vote on the best advice from fellow
                travelers.
              </p>
              <Button asChild className="mt-3 w-full">
                <Link to="/signup">Join now</Link>
              </Button>
              <p className="mt-2 text-center text-xs text-gray-400">
                Already have an account?{" "}
                <Link to="/login?next=/community" className="font-medium text-orange-600 underline">
                  Log in
                </Link>
              </p>
            </div>
          ) : null}
        </aside>

        <div>
          <div className="mb-4 flex items-center gap-2 text-sm">
            <span className="text-gray-500">Sort by:</span>
            <Link
              to={`/community?${new URLSearchParams({ ...(category ? { category } : {}), ...(q ? { q } : {}), sort: "new" }).toString()}`}
              className={`font-medium ${sort === "new" ? "text-orange-600" : "text-gray-500 hover:text-orange-600"}`}
            >
              Newest
            </Link>
            <span className="text-gray-300">·</span>
            <Link
              to={`/community?${new URLSearchParams({ ...(category ? { category } : {}), ...(q ? { q } : {}), sort: "top" }).toString()}`}
              className={`font-medium ${sort === "top" ? "text-orange-600" : "text-gray-500 hover:text-orange-600"}`}
            >
              Top voted
            </Link>
          </div>

          {posts.length === 0 ? (
            <div className="rounded-xl border border-dashed p-10 text-center text-gray-500">
              <p>No questions here yet.</p>
              <p className="mt-1 text-sm">Be the first to ask one.</p>
            </div>
          ) : (
            <ul className="space-y-3">
              {posts.map((p) => (
                <li key={p.id} className="flex gap-3 rounded-xl border p-4 transition-shadow hover:shadow-md">
                  <CommunityVoteButton
                    targetType="post"
                    targetId={p.id}
                    count={p.upvoteCount}
                    voted={votedSet.has(p.id)}
                    signedIn={signedIn}
                    currentPath={`/community/${p.slug}`}
                  />
                  <div className="min-w-0 flex-1">
                    <Badge className="mb-1.5 bg-gray-100 text-xs font-medium text-gray-600 hover:bg-gray-100 dark:bg-gray-800 dark:text-gray-300">
                      {communityCategoryLabel(p.category)}
                    </Badge>
                    <Link to={`/community/${p.slug}`} className="block">
                      <h2 className="font-semibold leading-snug hover:text-orange-600">{p.title}</h2>
                    </Link>
                    <p className="mt-1 line-clamp-2 text-sm text-gray-500">
                      {stripHtmlForDescription(p.body, 180)}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-gray-400">
                      <span>by {p.authorName}</span>
                      <span>·</span>
                      <span>{formatDistanceToNow(p.createdAt, { addSuffix: true })}</span>
                      <span className="flex items-center gap-1">
                        <MessageSquareIcon className="h-3.5 w-3.5" />
                        {p.answerCount}
                      </span>
                      <span className="flex items-center gap-1">
                        <EyeIcon className="h-3.5 w-3.5" />
                        {p.viewCount}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
