import { Form, Link, data } from "react-router";
import type { Route } from "./+types/admin.hotels";
import { listHotelsForAdmin, deleteHotel } from "~/lib/hotels.server";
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
  return [{ title: "Hotels — Tripshor Admin" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  const hotels = await listHotelsForAdmin();
  return { hotels };
}

export async function action({ request }: Route.ActionArgs) {
  await requireAdmin(request);
  const form = await request.formData();
  const id = String(form.get("id") ?? "");
  if (!id) return data({ error: "Invalid request." }, { status: 400 });
  await deleteHotel(id);
  return null;
}

export default function AdminHotels({ loaderData }: Route.ComponentProps) {
  const { hotels } = loaderData;

  return (
    <div className="rounded-2xl border bg-white p-5 dark:bg-gray-900">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-lg font-semibold">Hotels</h1>
        <Button asChild size="sm">
          <Link to="/admin/hotels/new">Add New</Link>
        </Button>
      </div>

      {hotels.length === 0 ? (
        <p className="text-sm text-gray-500">No hotels yet. Create your first one.</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Destination</TableHead>
              <TableHead>Price / night</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {hotels.map((h) => (
              <TableRow key={h.id}>
                <TableCell className="font-medium">{h.name}</TableCell>
                <TableCell className="text-sm text-gray-500">{h.destination}</TableCell>
                <TableCell className="text-sm">${(h.pricePerNightCents / 100).toLocaleString()}</TableCell>
                <TableCell>
                  <Badge variant={h.status === "published" ? "default" : "secondary"}>
                    {h.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button asChild size="sm" variant="ghost">
                      <Link to={`/admin/hotels/${h.id}/edit`}>Edit</Link>
                    </Button>
                    <Form method="post">
                      <input type="hidden" name="id" value={h.id} />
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
