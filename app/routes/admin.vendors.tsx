import { Form, Link, data } from "react-router";
import type { Route } from "./+types/admin.vendors";
import {
  listAllVendors,
  updateVendorStatus,
  updateVendorCommission,
  requireAdmin,
} from "~/lib/admin.server";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";

export function meta() {
  return [{ title: "Vendors — Tripshor Admin" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  const vendors = await listAllVendors();
  return { vendors };
}

export async function action({ request }: Route.ActionArgs) {
  await requireAdmin(request);
  const form = await request.formData();
  const intent = String(form.get("intent") ?? "");
  const vendorId = String(form.get("vendorId") ?? "");

  if (intent === "commission") {
    const bps = Math.round(Number(form.get("commissionPercent") ?? 0) * 100);
    if (!vendorId || Number.isNaN(bps) || bps < 0 || bps > 10000) {
      return data({ error: "Invalid commission rate." }, { status: 400 });
    }
    await updateVendorCommission(vendorId, bps);
    return null;
  }

  const statusMap: Record<string, "approved" | "suspended" | "rejected" | "pending"> = {
    approve: "approved",
    suspend: "suspended",
    reject: "rejected",
  };
  const status = statusMap[intent];
  if (!vendorId || !status) {
    return data({ error: "Invalid request." }, { status: 400 });
  }
  await updateVendorStatus(vendorId, status);
  return null;
}

export default function AdminVendors({ loaderData }: Route.ComponentProps) {
  const { vendors } = loaderData;

  return (
    <div className="rounded-2xl border bg-white p-5 dark:bg-gray-900">
    <h1 className="mb-4 text-lg font-semibold">Vendors</h1>
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Business</TableHead>
          <TableHead>Owner</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Commission</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {vendors.map((v) => (
          <TableRow key={v.id}>
            <TableCell className="font-medium">{v.businessName}</TableCell>
            <TableCell className="text-sm text-gray-500">{v.ownerEmail}</TableCell>
            <TableCell>
              <Badge
                variant={
                  v.status === "approved"
                    ? "default"
                    : v.status === "pending"
                      ? "secondary"
                      : "destructive"
                }
              >
                {v.status}
              </Badge>
            </TableCell>
            <TableCell>
              <Form method="post" className="flex items-center gap-1">
                <input type="hidden" name="intent" value="commission" />
                <input type="hidden" name="vendorId" value={v.id} />
                <Input
                  name="commissionPercent"
                  type="number"
                  min={0}
                  max={100}
                  step="0.1"
                  defaultValue={(v.commissionRateBps / 100).toString()}
                  className="h-8 w-20"
                />
                <span className="text-xs text-gray-400">%</span>
                <Button type="submit" size="sm" variant="ghost">
                  Save
                </Button>
              </Form>
            </TableCell>
            <TableCell className="text-right">
              <div className="flex justify-end gap-1">
                <Button asChild size="sm" variant="ghost">
                  <Link to={`/admin/vendors/${v.id}/edit`}>Edit</Link>
                </Button>
                <Form method="post">
                  <input type="hidden" name="intent" value="approve" />
                  <input type="hidden" name="vendorId" value={v.id} />
                  <Button type="submit" size="sm" variant="outline">
                    Approve
                  </Button>
                </Form>
                <Form method="post">
                  <input type="hidden" name="intent" value="suspend" />
                  <input type="hidden" name="vendorId" value={v.id} />
                  <Button type="submit" size="sm" variant="outline">
                    Suspend
                  </Button>
                </Form>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
    </div>
  );
}
