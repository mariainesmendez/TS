import { Form, data } from "react-router";
import type { Route } from "./+types/admin.guides";
import { listGuidesForModeration, adminSetGuideStatus } from "~/lib/admin.server";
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
  return [{ title: "Guides — Tripshor Admin" }];
}

export async function loader() {
  const guides = await listGuidesForModeration();
  return { guides };
}

export async function action({ request }: Route.ActionArgs) {
  const form = await request.formData();
  const intent = String(form.get("intent") ?? "");
  const guideId = String(form.get("guideId") ?? "");

  const statusMap: Record<string, "approved" | "rejected" | "pending"> = {
    approve: "approved",
    reject: "rejected",
  };
  const status = statusMap[intent];
  if (!guideId || !status) {
    return data({ error: "Invalid request." }, { status: 400 });
  }
  await adminSetGuideStatus(guideId, status);
  return null;
}

const TYPE_LABELS: Record<string, string> = {
  guide: "Guide",
  porter: "Porter",
  guide_porter: "Guide + Porter",
};

export default function AdminGuides({ loaderData }: Route.ComponentProps) {
  const { guides } = loaderData;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Type</TableHead>
          <TableHead>Contact</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {guides.map((g) => (
          <TableRow key={g.id}>
            <TableCell className="font-medium">{g.name}</TableCell>
            <TableCell>{TYPE_LABELS[g.type]}</TableCell>
            <TableCell className="text-sm text-gray-500">{g.contactEmail}</TableCell>
            <TableCell>
              <Badge
                variant={
                  g.status === "approved"
                    ? "default"
                    : g.status === "pending"
                      ? "secondary"
                      : "destructive"
                }
              >
                {g.status}
              </Badge>
            </TableCell>
            <TableCell className="text-right">
              <div className="flex justify-end gap-1">
                <Form method="post">
                  <input type="hidden" name="intent" value="approve" />
                  <input type="hidden" name="guideId" value={g.id} />
                  <Button type="submit" size="sm" variant="outline">
                    Approve
                  </Button>
                </Form>
                <Form method="post">
                  <input type="hidden" name="intent" value="reject" />
                  <input type="hidden" name="guideId" value={g.id} />
                  <Button type="submit" size="sm" variant="outline">
                    Reject
                  </Button>
                </Form>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
