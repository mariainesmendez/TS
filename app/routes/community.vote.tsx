import { data } from "react-router";
import type { Route } from "./+types/community.vote";
import { getSession } from "~/lib/session.server";
import { toggleCommunityVote } from "~/lib/community.server";

export async function action({ request }: Route.ActionArgs) {
  const session = await getSession(request);
  if (!session?.user) {
    return data({ error: "login_required" }, { status: 401 });
  }

  const form = await request.formData();
  const targetType = String(form.get("targetType") ?? "");
  const targetId = String(form.get("targetId") ?? "").trim();
  if ((targetType !== "post" && targetType !== "reply") || !targetId) {
    return data({ error: "Invalid vote target" }, { status: 400 });
  }

  const result = await toggleCommunityVote({
    userId: session.user.id,
    targetType,
    targetId,
  });
  return result;
}
