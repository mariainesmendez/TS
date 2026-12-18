import { Form, Link, data } from "react-router";
import type { Route } from "./+types/admin.community";
import { requireAdmin } from "~/lib/admin.server";
import { adminListCommunityPosts, adminSetCommunityPostStatus } from "~/lib/community.server";
import { communityCategoryLabel } from "~/lib/community";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";

export function meta() {
  return [{ title: "Community — Tripshor Admin" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  const posts = await adminListCommunityPosts();
  return { posts };
}

export async function action({ request }: Route.ActionArgs) {
  await requireAdmin(request);
  const form = await request.formData();
  const id = String(form.get("id") ?? "");
  const status = String(form.get("status") ?? "");
  if (!id || (status !== "published" && status !== "removed")) {
    return data({ error: "Invalid request." }, { status: 400 });
  }
  await adminSetCommunityPostStatus(id, status);
  return null;
}

export default function AdminCommunity({ loaderData }: Route.ComponentProps) {
  const { posts } = loaderData;

  return (
    <div className="rounded-2xl border bg-white p-5 dark:bg-gray-900">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">Community</h1>
          <p className="text-sm text-gray-500">
            Questions and answers posted by signed-up users in the Nepal Travel Community.
          </p>
        </div>
        <Button asChild size="sm">
          <Link to="/admin/community/new">Ask a question</Link>
        </Button>
      </div>

      {posts.length === 0 ? (
        <p className="py-8 text-center text-sm text-gray-500">No questions yet.</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Author</TableHead>
              <TableHead>Answers</TableHead>
              <TableHead>Votes</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {posts.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="max-w-64 truncate font-medium">
                  <Link to={`/community/${p.slug}`} target="_blank" className="hover:underline">
                    {p.title}
                  </Link>
                </TableCell>
                <TableCell>
                  <Badge variant="outline">{communityCategoryLabel(p.category)}</Badge>
                </TableCell>
                <TableCell className="text-sm">
                  <div>{p.authorName}</div>
                  <div className="text-xs text-gray-500">{p.authorEmail}</div>
                </TableCell>
                <TableCell className="text-sm">{p.answerCount}</TableCell>
                <TableCell className="text-sm">{p.upvoteCount}</TableCell>
                <TableCell>
                  <Badge variant={p.status === "published" ? "default" : "destructive"}>
                    {p.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button asChild size="sm" variant="ghost">
                      <Link to={`/admin/community/${p.id}/edit`}>Edit</Link>
                    </Button>
                    <Form method="post">
                      <input type="hidden" name="id" value={p.id} />
                      <input
                        type="hidden"
                        name="status"
                        value={p.status === "published" ? "removed" : "published"}
                      />
                      <Button type="submit" size="sm" variant="outline">
                        {p.status === "published" ? "Remove" : "Restore"}
                      </Button>
                    </Form>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
