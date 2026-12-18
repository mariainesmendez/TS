import { Form, Link, data } from "react-router";
import type { Route } from "./+types/admin.flights";
import { listFlightRoutesForAdmin, deleteFlightRoute } from "~/lib/flights.server";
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
  return [{ title: "Flights — Tripshor Admin" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  const routes = await listFlightRoutesForAdmin();
  return { routes };
}

export async function action({ request }: Route.ActionArgs) {
  await requireAdmin(request);
  const form = await request.formData();
  const id = String(form.get("id") ?? "");
  if (!id) return data({ error: "Invalid request." }, { status: 400 });
  await deleteFlightRoute(id);
  return null;
}

export default function AdminFlights({ loaderData }: Route.ComponentProps) {
  const { routes } = loaderData;

  return (
    <div className="rounded-2xl border bg-white p-5 dark:bg-gray-900">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-lg font-semibold">Flights</h1>
        <Button asChild size="sm">
          <Link to="/admin/flights/new">Add New</Link>
        </Button>
      </div>

      {routes.length === 0 ? (
        <p className="text-sm text-gray-500">No flight routes yet. Add your first one.</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Route</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Airline</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {routes.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="font-medium">
                  {r.fromCity} → {r.toCity}
                  {r.type === "international" && r.toCountry ? (
                    <span className="text-xs font-normal text-gray-500"> ({r.toCountry})</span>
                  ) : null}
                </TableCell>
                <TableCell>
                  <Badge variant="outline">{r.type}</Badge>
                </TableCell>
                <TableCell className="text-sm text-gray-500">{r.airline}</TableCell>
                <TableCell className="text-sm">
                  {r.isFromPrice ? "from " : ""}
                  {r.currency} {(r.priceCents / 100).toLocaleString()}
                </TableCell>
                <TableCell>
                  <Badge variant={r.status === "published" ? "default" : "secondary"}>
                    {r.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button asChild size="sm" variant="ghost">
                      <Link to={`/admin/flights/${r.id}/edit`}>Edit</Link>
                    </Button>
                    <Form method="post">
                      <input type="hidden" name="id" value={r.id} />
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
