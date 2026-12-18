import { Form, redirect, useNavigation } from "react-router";
import type { Route } from "./+types/admin.community.new";
import { requireAdmin } from "~/lib/admin.server";
import { createCommunityPost } from "~/lib/community.server";
import { COMMUNITY_CATEGORIES, isCommunityCategory } from "~/lib/community";
import { Input } from "~/components/ui/input";
import { Textarea } from "~/components/ui/textarea";
import { Label } from "~/components/ui/label";
import { Button } from "~/components/ui/button";

export function meta() {
  return [{ title: "Ask a question — Tripshor Admin" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  return null;
}

export async function action({ request }: Route.ActionArgs) {
  const admin = await requireAdmin(request);
  const form = await request.formData();
  const title = String(form.get("title") ?? "").trim();
  const body = String(form.get("body") ?? "").trim();
  const categoryInput = String(form.get("category") ?? "");
  const category = isCommunityCategory(categoryInput) ? categoryInput : "general";

  if (title.length < 10 || body.length < 20) {
    return { error: "Title needs 10+ characters and details need 20+ characters." };
  }

  await createCommunityPost({ authorId: admin.id, title, body, category });
  throw redirect("/admin/community");
}

export default function AdminCommunityNew({ actionData }: Route.ComponentProps) {
  const navigation = useNavigation();
  const isSubmitting = navigation.state !== "idle";

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border bg-white p-5 dark:bg-gray-900">
      <h1 className="mb-4 text-lg font-semibold">Ask a question</h1>
      <p className="mb-4 text-sm text-gray-500">
        Posted under your own admin account, same as any other community question.
      </p>
      <Form method="post" className="space-y-4">
        {actionData?.error ? (
          <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-400">
            {actionData.error}
          </p>
        ) : null}
        <div className="space-y-1.5">
          <Label htmlFor="title">Title</Label>
          <Input id="title" name="title" required minLength={10} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="category">Category</Label>
          <select
            id="category"
            name="category"
            defaultValue="general"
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
          <Label htmlFor="body">Details</Label>
          <Textarea id="body" name="body" rows={6} required minLength={20} />
        </div>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Posting..." : "Post question"}
        </Button>
      </Form>
    </div>
  );
}
