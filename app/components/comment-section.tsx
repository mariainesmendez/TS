import { useState } from "react";
import { useFetcher, Link } from "react-router";
import { StarIcon } from "~/components/icons";
import { Textarea } from "~/components/ui/textarea";
import { Button } from "~/components/ui/button";

export type PublicComment = {
  id: string;
  rating: number | null;
  body: string;
  createdAt: Date | string;
  userName: string;
};

export function CommentSection({
  entityType,
  entityId,
  comments,
  currentUserName,
}: {
  entityType: "package" | "vehicle" | "guide" | "hotel";
  entityId: string;
  comments: PublicComment[];
  currentUserName?: string | null;
}) {
  const fetcher = useFetcher<{ success?: boolean; error?: string }>();
  const [rating, setRating] = useState(5);
  const submitted = fetcher.data?.success === true;

  return (
    <div id="comments" className="space-y-5 border-t pt-8 scroll-mt-32">
      <h2 className="text-xl font-bold text-gray-900 dark:text-gray-50">
        Comments{comments.length > 0 ? ` (${comments.length})` : ""}
      </h2>

      {comments.length === 0 ? (
        <p className="text-sm text-gray-500">No comments yet — be the first to share your experience.</p>
      ) : (
        <div className="space-y-4">
          {comments.map((c) => (
            <div key={c.id} className="border-b pb-4 last:border-b-0">
              <div className="flex items-center gap-2">
                {c.rating ? (
                  <span className="flex items-center gap-0.5 text-orange-500">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <StarIcon
                        key={i}
                        className={`h-3.5 w-3.5 ${i < c.rating! ? "fill-orange-500" : "fill-none text-gray-300"}`}
                      />
                    ))}
                  </span>
                ) : null}
                <span className="text-sm font-medium">{c.userName}</span>
              </div>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{c.body}</p>
            </div>
          ))}
        </div>
      )}

      {currentUserName ? (
        submitted ? (
          <p className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-700 dark:bg-green-900/20 dark:text-green-400">
            Thanks! Your comment is awaiting admin approval before it appears here.
          </p>
        ) : (
          <fetcher.Form method="post" action="/comments" className="space-y-3 rounded-xl border p-4">
            <input type="hidden" name="entityType" value={entityType} />
            <input type="hidden" name="entityId" value={entityId} />
            <input type="hidden" name="rating" value={rating} />
            {fetcher.data?.error ? <p className="text-sm text-red-600">{fetcher.data.error}</p> : null}
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(n)}
                  className="p-0.5"
                  aria-label={`Rate ${n} stars`}
                >
                  <StarIcon className={`h-5 w-5 ${n <= rating ? "fill-orange-500 text-orange-500" : "fill-none text-gray-300"}`} />
                </button>
              ))}
            </div>
            <Textarea name="body" rows={3} required placeholder="Share your experience..." />
            <Button type="submit" size="sm" disabled={fetcher.state !== "idle"}>
              Post comment
            </Button>
          </fetcher.Form>
        )
      ) : (
        <p className="text-sm text-gray-500">
          <Link to="/login" className="font-medium text-orange-600 hover:underline">
            Sign in
          </Link>{" "}
          to post a comment.
        </p>
      )}
    </div>
  );
}
