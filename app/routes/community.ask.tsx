import { Form, redirect, useNavigation } from "react-router";
import type { Route } from "./+types/community.ask";
import { requireUserOrRedirect } from "~/lib/session.server";
import { createCommunityPost } from "~/lib/community.server";
import { COMMUNITY_CATEGORIES, isCommunityCategory } from "~/lib/community";
import { Input } from "~/components/ui/input";
import { Textarea } from "~/components/ui/textarea";
import { Label } from "~/components/ui/label";
import { Button } from "~/components/ui/button";
import { buildMeta } from "~/lib/seo";

export function meta() {
  return buildMeta({
    title: "Ask a Question — Nepal Travel Community | Tripshor",
    description: "Ask fellow travelers and locals a question about traveling in Nepal.",
    path: "/community/ask",
  });
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireUserOrRedirect(request);
  return null;
}

export async function action({ request }: Route.ActionArgs) {
  const user = await requireUserOrRedirect(request);
  const form = await request.formData();
  const title = String(form.get("title") ?? "").trim();
  const body = String(form.get("body") ?? "").trim();
  const categoryInput = String(form.get("category") ?? "");
  const category = isCommunityCategory(categoryInput) ? categoryInput : "general";

  if (title.length < 10) {
    return { error: "Give your question a title of at least 10 characters." };
  }
  if (body.length < 20) {
    return { error: "Add a few more details (at least 20 characters) so people can help." };
  }

  const post = await createCommunityPost({ authorId: user.id, title, body, category });
  throw redirect(`/community/${post.slug}`);
}

export default function CommunityAsk({ actionData }: Route.ComponentProps) {
  const navigation = useNavigation();
  const isSubmitting = navigation.state !== "idle";

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-2xl font-bold">Ask the community</h1>
      <p className="mt-1 text-sm text-gray-500">
        Be specific — a clear title gets better answers, and helps other travelers find this
        later too.
      </p>

      <Form method="post" className="mt-6 space-y-5">
        {actionData?.error ? (
          <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-400">
            {actionData.error}
          </p>
        ) : null}

        <div className="space-y-1.5">
          <Label htmlFor="title">Title</Label>
          <Input
            id="title"
            name="title"
            required
            minLength={10}
            placeholder="e.g. Is October a good time to trek the Annapurna Circuit?"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="category">Category</Label>
          <select
            id="category"
            name="category"
            defaultValue="general"
            className="h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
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
          <Textarea
            id="body"
            name="body"
            rows={8}
            required
            minLength={20}
            placeholder="Share what you already know and what you're trying to decide — the more context, the better the answers."
          />
        </div>

        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Posting..." : "Post question"}
        </Button>
      </Form>
    </div>
  );
}
