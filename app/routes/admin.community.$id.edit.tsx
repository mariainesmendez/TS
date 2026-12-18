import { Form, data, useNavigation } from "react-router";
import type { Route } from "./+types/admin.community.$id.edit";
import { requireAdmin } from "~/lib/admin.server";
import {
  adminGetCommunityPostById,
  adminUpdateCommunityPost,
  adminUpdateReply,
  adminSetReplyStatus,
  createCommunityReply,
} from "~/lib/community.server";
import { COMMUNITY_CATEGORIES, isCommunityCategory } from "~/lib/community";
import { communityPosts } from "~/db/schema";
import { resolveAdminSlug } from "~/lib/slug.server";
import { Input } from "~/components/ui/input";
import { Textarea } from "~/components/ui/textarea";
import { Label } from "~/components/ui/label";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/badge";

export function meta({ loaderData }: Route.MetaArgs) {
  return [{ title: loaderData ? `Edit: ${loaderData.post.title} — Tripshor Admin` : "Tripshor" }];
}

export async function loader({ request, params }: Route.LoaderArgs) {
  await requireAdmin(request);
  const result = await adminGetCommunityPostById(params.id);
  if (!result) throw new Response("Not found", { status: 404 });
  return result;
}

export async function action({ request, params }: Route.ActionArgs) {
  const admin = await requireAdmin(request);
  const form = await request.formData();
  const intent = String(form.get("intent") ?? "");

  if (intent === "update_post") {
    const title = String(form.get("title") ?? "").trim();
    const body = String(form.get("body") ?? "").trim();
    const categoryInput = String(form.get("category") ?? "");
    const status = String(form.get("status") ?? "");
    if (title.length < 10 || body.length < 20 || !isCommunityCategory(categoryInput)) {
      return data({ error: "Check the title, details and category." }, { status: 400 });
    }
    const slugResult = await resolveAdminSlug(
      communityPosts,
      communityPosts.id,
      communityPosts.slug,
      params.id,
      String(form.get("slug") ?? ""),
    );
    if (slugResult.error) return data({ error: slugResult.error }, { status: 400 });

    await adminUpdateCommunityPost(params.id, {
      title,
      slug: slugResult.slug,
      body,
      category: categoryInput,
      status: status === "removed" ? "removed" : "published",
    });
    return { ok: true };
  }

  if (intent === "update_reply") {
    const replyId = String(form.get("replyId") ?? "");
    const body = String(form.get("body") ?? "").trim();
    if (!replyId || body.length < 2) {
      return data({ error: "Answer text is required." }, { status: 400 });
    }
    await adminUpdateReply(replyId, body);
    return { ok: true };
  }

  if (intent === "set_reply_status") {
    const replyId = String(form.get("replyId") ?? "");
    const status = String(form.get("status") ?? "");
    if (!replyId || (status !== "published" && status !== "removed")) {
      return data({ error: "Invalid request." }, { status: 400 });
    }
    await adminSetReplyStatus(replyId, params.id, status);
    return { ok: true };
  }

  if (intent === "add_reply") {
    const body = String(form.get("body") ?? "").trim();
    if (body.length < 10) {
      return data({ error: "Answer needs at least 10 characters." }, { status: 400 });
    }
    await createCommunityReply({ postId: params.id, authorId: admin.id, body });
    return { ok: true };
  }

  return data({ error: "Unknown action." }, { status: 400 });
}

export default function AdminCommunityEdit({ loaderData, actionData }: Route.ComponentProps) {
  const { post, replies } = loaderData;
  const navigation = useNavigation();
  const isAddingReply =
    navigation.state !== "idle" && navigation.formData?.get("intent") === "add_reply";

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="rounded-2xl border bg-white p-5 dark:bg-gray-900">
        <h1 className="mb-4 text-lg font-semibold">Edit question</h1>
        {actionData?.error ? (
          <p className="mb-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-400">
            {actionData.error}
          </p>
        ) : null}
        <Form method="post" className="space-y-4">
          <input type="hidden" name="intent" value="update_post" />
          <div className="space-y-1.5">
            <Label htmlFor="title">Title</Label>
            <Input id="title" name="title" defaultValue={post.title} required minLength={10} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="slug">Slug</Label>
            <Input id="slug" name="slug" defaultValue={post.slug} required />
            <p className="text-xs text-gray-500">
              Public URL: /community/{post.slug}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="category">Category</Label>
              <select
                id="category"
                name="category"
                defaultValue={post.category}
                className="h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none dark:bg-input/30"
              >
                {COMMUNITY_CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="status">Status</Label>
              <select
                id="status"
                name="status"
                defaultValue={post.status}
                className="h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none dark:bg-input/30"
              >
                <option value="published">published</option>
                <option value="removed">removed</option>
              </select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="body">Details</Label>
            <Textarea id="body" name="body" rows={6} defaultValue={post.body} required minLength={20} />
          </div>
          <Button type="submit">Save question</Button>
        </Form>
      </div>

      <div className="rounded-2xl border bg-white p-5 dark:bg-gray-900">
        <h2 className="mb-4 text-lg font-semibold">
          Answers {replies.length > 0 ? `(${replies.length})` : ""}
        </h2>

        {replies.length === 0 ? (
          <p className="text-sm text-gray-500">No answers yet.</p>
        ) : (
          <ul className="space-y-4">
            {replies.map((r) => (
              <li key={r.id} className="rounded-lg border p-3">
                <div className="mb-2 flex items-center gap-2 text-xs text-gray-500">
                  <span className="font-medium text-gray-700 dark:text-gray-300">{r.authorName}</span>
                  {r.isBestAnswer ? <Badge>best answer</Badge> : null}
                  <Badge variant={r.status === "published" ? "secondary" : "destructive"}>
                    {r.status}
                  </Badge>
                </div>
                <Form method="post" className="space-y-2">
                  <input type="hidden" name="intent" value="update_reply" />
                  <input type="hidden" name="replyId" value={r.id} />
                  <Textarea name="body" rows={3} defaultValue={r.body} />
                  <div className="flex gap-2">
                    <Button type="submit" size="sm" variant="outline">
                      Save
                    </Button>
                  </div>
                </Form>
                <Form method="post" className="mt-1">
                  <input type="hidden" name="intent" value="set_reply_status" />
                  <input type="hidden" name="replyId" value={r.id} />
                  <input
                    type="hidden"
                    name="status"
                    value={r.status === "published" ? "removed" : "published"}
                  />
                  <Button type="submit" size="sm" variant="ghost">
                    {r.status === "published" ? "Remove answer" : "Restore answer"}
                  </Button>
                </Form>
              </li>
            ))}
          </ul>
        )}

        <Form method="post" className="mt-5 space-y-2 border-t pt-4">
          <input type="hidden" name="intent" value="add_reply" />
          <Label htmlFor="newReply">Add an answer as admin</Label>
          <Textarea id="newReply" name="body" rows={3} required minLength={10} />
          <Button type="submit" size="sm" disabled={isAddingReply}>
            {isAddingReply ? "Posting..." : "Post answer"}
          </Button>
        </Form>
      </div>
    </div>
  );
}
