import { Form, Link, data } from "react-router";
import type { Route } from "./+types/admin.journal";
import { listPostsForAdmin, deletePost } from "~/lib/journal.server";
import { requireAdmin } from "~/lib/admin.server";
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
  return [{ title: "Journal — Tripshor Admin" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  const posts = await listPostsForAdmin();
  return { posts };
}

export async function action({ request }: Route.ActionArgs) {
  await requireAdmin(request);
  const form = await request.formData();
  const id = String(form.get("id") ?? "");
  if (!id) {
    return data({ error: "Invalid request." }, { status: 400 });
  }
  await deletePost(id);
  return null;
}

export default function AdminJournal({ loaderData }: Route.ComponentProps) {
  const { posts } = loaderData;

  return (
    <div className="rounded-2xl border bg-white p-5 dark:bg-gray-900">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-lg font-semibold">Journal</h1>
        <Button asChild size="sm">
          <Link to="/admin/journal/new">Add New</Link>
        </Button>
      </div>

      {posts.length === 0 ? (
        <p className="text-sm text-gray-500">No journal posts yet. Create your first one.</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {posts.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-medium">{p.title}</TableCell>
                <TableCell className="text-sm text-gray-500">/journal/{p.slug}</TableCell>
                <TableCell>
                  <Badge variant={p.status === "published" ? "default" : "secondary"}>
                    {p.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button asChild size="sm" variant="ghost">
                      <Link to={`/admin/journal/${p.id}/edit`}>Edit</Link>
                    </Button>
                    <Form method="post">
                      <input type="hidden" name="id" value={p.id} />
                      <Button type="submit" size="sm" variant="outline">
                        Delete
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
