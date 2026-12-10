import { Form, Link, data } from "react-router";
import type { Route } from "./+types/admin.guides";
import { listGuidesForModeration, adminSetGuideStatus, requireAdmin } from "~/lib/admin.server";
import { r2PublicUrl } from "~/lib/images.server";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { UsersIcon } from "~/components/icons";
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

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  const guides = await listGuidesForModeration();
  return {
    guides: guides.map((g) => ({ ...g, photoUrl: r2PublicUrl(g.photoKey) })),
  };
}

export async function action({ request }: Route.ActionArgs) {
  await requireAdmin(request);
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

const CATEGORY_LABELS: Record<string, string> = {
  tour_guide: "Tour Guide",
  trekking_guide: "Trekking Guide",
  climbing_guide: "Climbing Guide",
};

const GENDER_LABELS: Record<string, string> = {
  male: "Male",
  female: "Female",
};

export default function AdminGuides({ loaderData }: Route.ComponentProps) {
  const { guides } = loaderData;

  return (
    <div className="rounded-2xl border bg-white p-5 dark:bg-gray-900">
    <h1 className="mb-4 text-lg font-semibold">Guides &amp; Porters</h1>
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Type</TableHead>
          <TableHead>Category</TableHead>
          <TableHead>Gender</TableHead>
          <TableHead>Contact</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {guides.map((g) => {
          return (
          <TableRow key={g.id}>
            <TableCell className="font-medium">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 flex-none overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                  {g.photoUrl ? (
                    <img src={g.photoUrl} alt={g.name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <UsersIcon className="h-4 w-4 text-gray-300" />
                    </div>
                  )}
                </div>
                {g.name}
              </div>
            </TableCell>
            <TableCell>{TYPE_LABELS[g.type]}</TableCell>
            <TableCell>{CATEGORY_LABELS[g.category]}</TableCell>
            <TableCell>{GENDER_LABELS[g.gender]}</TableCell>
            <TableCell className="text-sm text-gray-500">{g.contactEmail ?? "—"}</TableCell>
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
                <Button asChild size="sm" variant="ghost">
                  <Link to={`/admin/guides/${g.id}/edit`}>Edit</Link>
                </Button>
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
          );
        })}
      </TableBody>
    </Table>
    </div>
  );
}
