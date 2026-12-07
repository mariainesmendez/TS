import { data } from "react-router";
import type { Route } from "./+types/api.comments";
import { getSession } from "~/lib/session.server";
import { createComment, type CommentEntityType } from "~/lib/comments.server";

const ALLOWED_TYPES = new Set<CommentEntityType>(["package", "vehicle", "guide", "hotel"]);

export async function action({ request }: Route.ActionArgs) {
  const session = await getSession(request);
  if (!session?.user) {
    return data({ error: "Please sign in to post a comment." }, { status: 401 });
  }

  const form = await request.formData();
  const entityType = String(form.get("entityType") ?? "");
  const entityId = String(form.get("entityId") ?? "").trim();
  const body = String(form.get("body") ?? "").trim();
  const ratingRaw = form.get("rating");
  const rating = ratingRaw ? Number(ratingRaw) : undefined;

  if (!ALLOWED_TYPES.has(entityType as CommentEntityType) || !entityId || !body) {
    return data({ error: "Please write a comment before submitting." }, { status: 400 });
  }
  if (rating !== undefined && (Number.isNaN(rating) || rating < 1 || rating > 5)) {
    return data({ error: "Invalid rating." }, { status: 400 });
  }

  await createComment({
    entityType: entityType as CommentEntityType,
    entityId,
    userId: session.user.id,
    rating,
    body,
  });

  return data({ success: true });
}
