import { Form, Link, data } from "react-router";
import type { Route } from "./+types/admin.packages";
import { listAllPackagesForModeration, adminSetPackageStatus, requireAdmin } from "~/lib/admin.server";
import { formatPrice } from "~/components/package-card";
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
  return [{ title: "Packages — Tripshor Admin" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  const packages = await listAllPackagesForModeration();
  return { packages };
}

export async function action({ request }: Route.ActionArgs) {
  await requireAdmin(request);
  const form = await request.formData();
  const packageId = String(form.get("packageId") ?? "");
  const status = String(form.get("status") ?? "") as
    | "draft"
    | "published"
    | "archived";

  if (!packageId || !["draft", "published", "archived"].includes(status)) {
    return data({ error: "Invalid request." }, { status: 400 });
  }
  await adminSetPackageStatus(packageId, status);
  return null;
}

export default function AdminPackages({ loaderData }: Route.ComponentProps) {
  const { packages } = loaderData;

  return (
    <div className="rounded-2xl border bg-white p-5 dark:bg-gray-900">
    <div className="mb-4 flex items-center justify-between">
      <h1 className="text-lg font-semibold">Packages</h1>
      <Button asChild size="sm">
        <Link to="/admin/packages/new">Add New</Link>
      </Button>
    </div>
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Title</TableHead>
          <TableHead>Vendor</TableHead>
          <TableHead>Destination</TableHead>
          <TableHead>Price</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {packages.map((p) => (
          <TableRow key={p.id}>
            <TableCell className="font-medium">{p.title}</TableCell>
            <TableCell className="text-sm text-gray-500">{p.vendorName}</TableCell>
            <TableCell>{p.destination}</TableCell>
            <TableCell>{formatPrice(p.basePriceCents, p.currency)}</TableCell>
            <TableCell>
              <Badge variant={p.status === "published" ? "default" : "secondary"}>
                {p.status}
              </Badge>
            </TableCell>
            <TableCell className="text-right">
              <div className="flex justify-end gap-1">
                <Button asChild size="sm" variant="ghost">
                  <Link to={`/admin/packages/${p.id}/edit`}>Edit</Link>
                </Button>
                {p.status !== "archived" ? (
                  <Form method="post">
                    <input type="hidden" name="packageId" value={p.id} />
                    <input type="hidden" name="status" value="archived" />
                    <Button type="submit" size="sm" variant="outline">
                      Archive
                    </Button>
                  </Form>
                ) : null}
                {p.status === "published" ? (
                  <Form method="post">
                    <input type="hidden" name="packageId" value={p.id} />
                    <input type="hidden" name="status" value="draft" />
                    <Button type="submit" size="sm" variant="outline">
                      Unpublish
                    </Button>
                  </Form>
                ) : null}
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
    </div>
  );
}
