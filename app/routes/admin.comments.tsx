import { Form, Link, data } from "react-router";
import type { Route } from "./+types/admin.comments";
import { requireAdmin } from "~/lib/admin.server";
import { listCommentsForAdmin, adminSetCommentStatus } from "~/lib/comments.server";
import { StarIcon } from "~/components/icons";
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
  return [{ title: "Comments — Tripshor Admin" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  const comments = await listCommentsForAdmin();
  return { comments };
}

export async function action({ request }: Route.ActionArgs) {
  await requireAdmin(request);
  const form = await request.formData();
  const id = String(form.get("id") ?? "");
  const status = String(form.get("status") ?? "");
  const valid = ["pending", "approved", "rejected"];
  if (!id || !valid.includes(status)) {
    return data({ error: "Invalid request." }, { status: 400 });
  }
  await adminSetCommentStatus(id, status as "pending" | "approved" | "rejected");
  return null;
}

const ENTITY_LABEL: Record<string, string> = {
  package: "Package",
  vehicle: "Transport",
  guide: "Guide/Porter",
  hotel: "Hotel",
};

export default function AdminComments({ loaderData }: Route.ComponentProps) {
  const { comments } = loaderData;

  return (
    <div className="rounded-2xl border bg-white p-5 dark:bg-gray-900">
      <h1 className="mb-1 text-lg font-semibold">Comments</h1>
      <p className="mb-4 text-sm text-gray-500">
        Signed-in visitors can leave a comment on any package, transport, guide/porter, or hotel
        page. Approve one to make it visible on that page, or reject it.
      </p>
      {comments.length === 0 ? (
        <p className="py-8 text-center text-sm text-gray-500">No comments yet.</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Listing</TableHead>
              <TableHead>Author</TableHead>
              <TableHead>Rating</TableHead>
              <TableHead>Comment</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {comments.map((c) => (
              <TableRow key={c.id}>
                <TableCell>
                  <Badge variant="outline" className="mb-1">
                    {ENTITY_LABEL[c.entityType] ?? c.entityType}
                  </Badge>
                  <div className="text-sm">
                    {c.entityHref ? (
                      <Link to={c.entityHref} className="hover:underline" target="_blank">
                        {c.entityTitle}
                      </Link>
                    ) : (
                      c.entityTitle
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-sm">
                  <div>{c.userName}</div>
                  <div className="text-xs text-gray-500">{c.userEmail}</div>
                </TableCell>
                <TableCell>
                  {c.rating ? (
                    <span className="flex items-center gap-0.5 text-orange-500">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <StarIcon
                          key={i}
                          className={`h-3.5 w-3.5 ${i < c.rating! ? "fill-orange-500" : "fill-none text-gray-300"}`}
                        />
                      ))}
                    </span>
                  ) : (
                    "—"
                  )}
                </TableCell>
                <TableCell className="max-w-72 text-sm text-gray-600 dark:text-gray-400">
                  {c.body}
                </TableCell>
                <TableCell>
                  <Badge variant="secondary">{c.status}</Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    {c.status !== "approved" ? (
                      <Form method="post">
                        <input type="hidden" name="id" value={c.id} />
                        <input type="hidden" name="status" value="approved" />
                        <Button type="submit" size="sm" variant="outline">
                          Approve
                        </Button>
                      </Form>
                    ) : null}
                    {c.status !== "rejected" ? (
                      <Form method="post">
                        <input type="hidden" name="id" value={c.id} />
                        <input type="hidden" name="status" value="rejected" />
                        <Button type="submit" size="sm" variant="outline">
                          Reject
                        </Button>
                      </Form>
                    ) : null}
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
