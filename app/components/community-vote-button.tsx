import { Link, useFetcher } from "react-router";
import { ArrowUpIcon } from "~/components/icons";
import { cn } from "~/lib/utils";

export function CommunityVoteButton({
  targetType,
  targetId,
  count,
  voted,
  signedIn,
  currentPath,
}: {
  targetType: "post" | "reply";
  targetId: string;
  count: number;
  voted: boolean;
  signedIn: boolean;
  currentPath: string;
}) {
  const fetcher = useFetcher();

  const pendingDelta = fetcher.formData ? (fetcher.formData.get("_voted") === "1" ? -1 : 1) : 0;
  const isVoted = fetcher.formData ? pendingDelta === 1 : voted;
  const displayCount = count + (fetcher.formData ? pendingDelta : 0);

  if (!signedIn) {
    return (
      <Link
        to={`/login?next=${encodeURIComponent(currentPath)}`}
        title="Sign in to vote"
        className="flex flex-col items-center gap-0.5 rounded-md px-2 py-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
      >
        <ArrowUpIcon className="h-4 w-4" />
        <span className="text-xs font-semibold">{count}</span>
      </Link>
    );
  }

  return (
    <fetcher.Form method="post" action="/community/vote">
      <input type="hidden" name="targetType" value={targetType} />
      <input type="hidden" name="targetId" value={targetId} />
      <input type="hidden" name="_voted" value={voted ? "1" : "0"} />
      <button
        type="submit"
        aria-pressed={isVoted}
        className={cn(
          "flex flex-col items-center gap-0.5 rounded-md px-2 py-1 transition-colors",
          isVoted
            ? "bg-orange-50 text-orange-600 dark:bg-orange-950"
            : "text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800",
        )}
      >
        <ArrowUpIcon className="h-4 w-4" />
        <span className="text-xs font-semibold">{displayCount}</span>
      </button>
    </fetcher.Form>
  );
}
