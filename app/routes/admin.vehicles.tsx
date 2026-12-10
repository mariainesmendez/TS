import { Form, Link, data } from "react-router";
import type { Route } from "./+types/admin.vehicles";
import { listVehiclesForAdmin, deleteVehicle } from "~/lib/transport.server";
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
  return [{ title: "Vehicles — Tripshor Admin" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  const items = await listVehiclesForAdmin();
  return { items };
}

export async function action({ request }: Route.ActionArgs) {
  await requireAdmin(request);
  const form = await request.formData();
  const id = String(form.get("id") ?? "");
  if (!id) return data({ error: "Invalid request." }, { status: 400 });
  await deleteVehicle(id);
  return null;
}

const TRIP_TYPE_LABELS: Record<string, string> = {
  transfer: "Transfer",
  day_tour: "Day tour",
  tour_package: "Tour package",
};

export default function AdminVehicles({ loaderData }: Route.ComponentProps) {
  const { items } = loaderData;

  return (
    <div className="rounded-2xl border bg-white p-5 dark:bg-gray-900">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-lg font-semibold">Vehicles</h1>
        <Button asChild size="sm">
          <Link to="/admin/vehicles/new">Add New</Link>
        </Button>
      </div>

      {items.length === 0 ? (
        <p className="text-sm text-gray-500">No vehicles yet. Create your first one.</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Vehicle</TableHead>
              <TableHead>Trip type</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((v) => (
              <TableRow key={v.id}>
                <TableCell className="font-medium">{v.title}</TableCell>
                <TableCell className="text-sm text-gray-500">{v.vehicleTypeLabel}</TableCell>
                <TableCell>{TRIP_TYPE_LABELS[v.tripType]}</TableCell>
                <TableCell className="text-sm">
                  {v.isFromPrice ? "from " : ""}${(v.priceCents / 100).toLocaleString()}
                  {v.priceUnit === "person" ? "/person" : ""}
                </TableCell>
                <TableCell>
                  <Badge variant={v.status === "published" ? "default" : "secondary"}>
                    {v.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button asChild size="sm" variant="ghost">
                      <Link to={`/admin/vehicles/${v.id}/edit`}>Edit</Link>
                    </Button>
                    <Form method="post">
                      <input type="hidden" name="id" value={v.id} />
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
