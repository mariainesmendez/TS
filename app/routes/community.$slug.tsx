import { Form, Link, data, useNavigation } from "react-router";
import { formatDistanceToNow } from "date-fns";
import type { Route } from "./+types/community.$slug";
import {
  getCommunityPostBySlug,
  listRepliesForPost,
  incrementPostViewCount,
  createCommunityReply,
  listUserVotedTargetIds,
  markBestAnswer,
} from "~/lib/community.server";
import { getSession } from "~/lib/session.server";
import { communityCategoryLabel } from "~/lib/community";
import { CommunityVoteButton } from "~/components/community-vote-button";
import { Badge } from "~/components/ui/badge";
import { Textarea } from "~/components/ui/textarea";
import { Button } from "~/components/ui/button";
import { CheckIcon, MessageSquareIcon, EyeIcon } from "~/components/icons";
import { buildMeta, jsonLdMeta, SITE_URL, stripHtmlForDescription } from "~/lib/seo";

export function meta({ loaderData, params }: Route.MetaArgs) {
  if (!loaderData) {
    return buildMeta({ title: "Question not found | Tripshor", description: "", path: `/community/${params.slug}` });
  }
  const { post, replies } = loaderData;

  return [
    ...buildMeta({
      title: `${post.title} — Nepal Travel Community | Tripshor`,
      description: stripHtmlForDescription(post.body, 160),
      path: `/community/${post.slug}`,
    }),
    jsonLdMeta({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Community", item: `${SITE_URL}/community` },
        { "@type": "ListItem", position: 2, name: post.title, item: `${SITE_URL}/community/${post.slug}` },
      ],
    }),
    jsonLdMeta({
      "@context": "https://schema.org",
      "@type": "QAPage",
      mainEntity: {
        "@type": "Question",
        name: post.title,
        text: post.body,
        answerCount: post.answerCount,
        upvoteCount: post.upvoteCount,
        dateCreated: new Date(post.createdAt).toISOString(),
        author: { "@type": "Person", name: post.authorName },
        ...(replies.length > 0
          ? {
              suggestedAnswer: replies
                .filter((r) => !r.isBestAnswer)
                .map((r) => ({
                  "@type": "Answer",
                  text: r.body,
                  dateCreated: new Date(r.createdAt).toISOString(),
                  upvoteCount: r.upvoteCount,
                  author: { "@type": "Person", name: r.authorName },
                })),
            }
          : {}),
        ...(replies.some((r) => r.isBestAnswer)
          ? {
              acceptedAnswer: (() => {
                const best = replies.find((r) => r.isBestAnswer)!;
                return {
                  "@type": "Answer",
                  text: best.body,
                  dateCreated: new Date(best.createdAt).toISOString(),
                  upvoteCount: best.upvoteCount,
                  author: { "@type": "Person", name: best.authorName },
                };
              })(),
            }
          : {}),
      },
    }),
  ];
}

export async function loader({ request, params }: Route.LoaderArgs) {
  const post = await getCommunityPostBySlug(params.slug);
  if (!post) throw new Response("Not found", { status: 404 });

  await incrementPostViewCount(post.id);

  const session = await getSession(request);
  const replies = await listRepliesForPost(post.id);

  let votedIds = new Set<string>();
  if (session?.user) {
    const userId = session.user.id;
    const [postVotes, replyVotes] = await Promise.all([
      listUserVotedTargetIds(userId, "post", [post.id]),
      listUserVotedTargetIds(userId, "reply", replies.map((r) => r.id)),
    ]);
    votedIds = new Set([...postVotes, ...replyVotes]);
  }

  return {
    post,
    replies,
    signedIn: !!session?.user,
    isAuthor: session?.user?.id === post.authorId,
    votedIds: [...votedIds],
  };
}

export async function action({ request, params }: Route.ActionArgs) {
  const session = await getSession(request);
  if (!session?.user) {
    return data({ error: "Please sign in to answer." }, { status: 401 });
  }

  const post = await getCommunityPostBySlug(params.slug);
  if (!post) throw new Response("Not found", { status: 404 });

  const form = await request.formData();
  const intent = String(form.get("intent") ?? "reply");

  if (intent === "mark_best") {
    const replyId = String(form.get("replyId") ?? "");
    await markBestAnswer({ postId: post.id, replyId, requesterId: session.user.id });
    return { ok: true };
  }

  const body = String(form.get("body") ?? "").trim();
  if (body.length < 10) {
    return { error: "Your answer needs to be at least 10 characters." };
  }
  await createCommunityReply({ postId: post.id, authorId: session.user.id, body });
  return { ok: true };
}

export default function CommunityPost({ loaderData, actionData }: Route.ComponentProps) {
  const { post, replies, signedIn, isAuthor, votedIds } = loaderData;
  const votedSet = new Set(votedIds);
  const currentPath = `/community/${post.slug}`;
  const navigation = useNavigation();
  const isPostingReply =
    navigation.state !== "idle" && navigation.formData?.get("intent") === "reply";

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <nav className="mb-4 flex items-center gap-1.5 text-xs text-gray-500">
        <Link to="/community" className="hover:underline">
          Community
        </Link>
        <span>/</span>
        <Link to={`/community?category=${post.category}`} className="hover:underline">
          {communityCategoryLabel(post.category)}
        </Link>
      </nav>

      <div className="flex gap-4">
        <CommunityVoteButton
          targetType="post"
          targetId={post.id}
          count={post.upvoteCount}
          voted={votedSet.has(post.id)}
          signedIn={signedIn}
          currentPath={currentPath}
        />
        <div className="min-w-0 flex-1">
          <Badge className="mb-2 bg-gray-100 text-xs font-medium text-gray-600 hover:bg-gray-100 dark:bg-gray-800 dark:text-gray-300">
            {communityCategoryLabel(post.category)}
          </Badge>
          <h1 className="text-2xl font-bold leading-tight">{post.title}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-gray-400">
            <span>Asked by {post.authorName}</span>
            <span>·</span>
            <span>{formatDistanceToNow(post.createdAt, { addSuffix: true })}</span>
            <span className="flex items-center gap-1">
              <EyeIcon className="h-3.5 w-3.5" />
              {post.viewCount} views
            </span>
          </div>
          <p className="mt-4 whitespace-pre-line text-gray-700 dark:text-gray-300">{post.body}</p>
        </div>
      </div>

      <div className="mt-10 border-t pt-6">
        <h2 className="flex items-center gap-2 text-lg font-bold">
          <MessageSquareIcon className="h-5 w-5" />
          {replies.length} {replies.length === 1 ? "Answer" : "Answers"}
        </h2>

        {replies.length === 0 ? (
          <p className="mt-4 text-sm text-gray-500">No answers yet — be the first to help.</p>
        ) : (
          <ul className="mt-4 space-y-5">
            {replies.map((r) => (
              <li key={r.id} className="flex gap-4 border-b pb-5 last:border-b-0">
                <CommunityVoteButton
                  targetType="reply"
                  targetId={r.id}
                  count={r.upvoteCount}
                  voted={votedSet.has(r.id)}
                  signedIn={signedIn}
                  currentPath={currentPath}
                />
                <div className="min-w-0 flex-1">
                  {r.isBestAnswer ? (
                    <p className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-green-600">
                      <CheckIcon className="h-3.5 w-3.5" />
                      Best answer
                    </p>
                  ) : null}
                  <p className="whitespace-pre-line text-sm text-gray-700 dark:text-gray-300">{r.body}</p>
                  <div className="mt-2 flex items-center gap-3 text-xs text-gray-400">
                    <span>{r.authorName}</span>
                    <span>·</span>
                    <span>{formatDistanceToNow(r.createdAt, { addSuffix: true })}</span>
                    {isAuthor && !r.isBestAnswer ? (
                      <Form method="post">
                        <input type="hidden" name="intent" value="mark_best" />
                        <input type="hidden" name="replyId" value={r.id} />
                        <button type="submit" className="font-medium text-orange-600 hover:underline">
                          Mark as best answer
                        </button>
                      </Form>
                    ) : null}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-8 border-t pt-6">
        {signedIn ? (
          <Form method="post" className="space-y-3">
            {actionData?.error ? <p className="text-sm text-red-600">{actionData.error}</p> : null}
            <input type="hidden" name="intent" value="reply" />
            <Textarea
              name="body"
              rows={4}
              required
              minLength={10}
              placeholder="Share what you know..."
            />
            <Button type="submit" disabled={isPostingReply}>
              {isPostingReply ? "Posting..." : "Post answer"}
            </Button>
          </Form>
        ) : (
          <p className="text-sm text-gray-500">
            <Link
              to={`/login?next=${encodeURIComponent(currentPath)}`}
              className="font-medium text-orange-600 hover:underline"
            >
              Sign in
            </Link>{" "}
            to post an answer.
          </p>
        )}
      </div>
    </div>
  );
}
