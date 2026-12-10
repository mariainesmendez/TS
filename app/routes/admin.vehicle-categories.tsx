import { useState } from "react";
import { Form, data } from "react-router";
import type { Route } from "./+types/admin.vehicle-categories";
import { vehicleCategoriesApi } from "~/lib/transport.server";
import { requireAdmin } from "~/lib/admin.server";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";

export function meta() {
  return [{ title: "Vehicle Categories — Tripshor Admin" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  const items = await vehicleCategoriesApi.list();
  return { items };
}

function toCents(v: FormDataEntryValue | null) {
  const n = Number(v ?? "");
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) : undefined;
}

export async function action({ request }: Route.ActionArgs) {
  await requireAdmin(request);
  const form = await request.formData();
  const intent = String(form.get("intent") ?? "");

  if (intent === "delete") {
    const id = String(form.get("id") ?? "");
    if (id) await vehicleCategoriesApi.remove(id);
    return null;
  }

  const name = String(form.get("name") ?? "").trim();
  if (!name) {
    return data({ error: "Name is required." }, { status: 400 });
  }
  const input = {
    name,
    maxPassengers: Number(form.get("maxPassengers") ?? "") || undefined,
    dailyRateCents: toCents(form.get("dailyRate")),
    halfDayRateCents: toCents(form.get("halfDayRate")),
    monthlyRateCents: toCents(form.get("monthlyRate")),
    overnightRateCents: toCents(form.get("overnightRate")),
    description: String(form.get("description") ?? "").trim() || undefined,
  };

  if (intent === "update") {
    const id = String(form.get("id") ?? "");
    if (id) await vehicleCategoriesApi.update(id, input);
    return null;
  }

  await vehicleCategoriesApi.create(input);
  return null;
}

function dollars(cents: number | null) {
  return cents == null ? "" : String(cents / 100);
}

function CategoryForm({
  item,
  onDone,
}: {
  item?: {
    id: string;
    name: string;
    maxPassengers: number | null;
    dailyRateCents: number | null;
    halfDayRateCents: number | null;
    monthlyRateCents: number | null;
    overnightRateCents: number | null;
    description: string | null;
  };
  onDone?: () => void;
}) {
  return (
    <Form
      method="post"
      className="grid grid-cols-2 gap-3 sm:grid-cols-4"
      onSubmit={() => onDone?.()}
    >
      <input type="hidden" name="intent" value={item ? "update" : "create"} />
      {item ? <input type="hidden" name="id" value={item.id} /> : null}
      <div className="col-span-2 sm:col-span-1">
        <Label>Name</Label>
        <Input name="name" defaultValue={item?.name} required placeholder="Jeep" />
      </div>
      <div>
        <Label>Max passengers</Label>
        <Input
          name="maxPassengers"
          type="number"
          min={1}
          defaultValue={item?.maxPassengers ?? undefined}
        />
      </div>
      <div>
        <Label>Daily rate (USD, 5+ days)</Label>
        <Input name="dailyRate" type="number" min={0} step="0.01" defaultValue={dollars(item?.dailyRateCents ?? null)} />
      </div>
      <div>
        <Label>Half-day rate (USD)</Label>
        <Input name="halfDayRate" type="number" min={0} step="0.01" defaultValue={dollars(item?.halfDayRateCents ?? null)} />
      </div>
      <div>
        <Label>Monthly rate (USD)</Label>
        <Input name="monthlyRate" type="number" min={0} step="0.01" defaultValue={dollars(item?.monthlyRateCents ?? null)} />
      </div>
      <div>
        <Label>Overnight rate (USD, per night)</Label>
        <Input name="overnightRate" type="number" min={0} step="0.01" defaultValue={dollars(item?.overnightRateCents ?? null)} />
      </div>
      <div className="col-span-2 sm:col-span-3">
        <Label>Description (optional)</Label>
        <Input name="description" defaultValue={item?.description ?? ""} />
      </div>
      <div className="flex items-end gap-2">
        <Button type="submit">{item ? "Save" : "Add new"}</Button>
        {item ? (
          <Button type="button" variant="outline" onClick={() => onDone?.()}>
            Cancel
          </Button>
        ) : null}
      </div>
    </Form>
  );
}

function CategoryRow({ item }: { item: NonNullable<Parameters<typeof CategoryForm>[0]["item"]> }) {
  const [editing, setEditing] = useState(false);

  if (editing) {
    return (
      <TableRow>
        <TableCell colSpan={6}>
          <CategoryForm item={item} onDone={() => setEditing(false)} />
        </TableCell>
      </TableRow>
    );
  }

  return (
    <TableRow>
      <TableCell className="font-medium">{item.name}</TableCell>
      <TableCell>{item.maxPassengers ?? "—"}</TableCell>
      <TableCell>{item.dailyRateCents != null ? `$${item.dailyRateCents / 100}/day` : "—"}</TableCell>
      <TableCell>{item.halfDayRateCents != null ? `$${item.halfDayRateCents / 100}` : "—"}</TableCell>
      <TableCell>{item.monthlyRateCents != null ? `$${item.monthlyRateCents / 100}` : "—"}</TableCell>
      <TableCell className="text-right">
        <div className="flex justify-end gap-1">
          <Button type="button" size="sm" variant="ghost" onClick={() => setEditing(true)}>
            Edit
          </Button>
          <Form method="post">
            <input type="hidden" name="intent" value="delete" />
            <input type="hidden" name="id" value={item.id} />
            <Button type="submit" size="sm" variant="outline">
              Delete
            </Button>
          </Form>
        </div>
      </TableCell>
    </TableRow>
  );
}

export default function AdminVehicleCategories({ loaderData, actionData }: Route.ComponentProps) {
  const { items } = loaderData;
  const error = (actionData as { error?: string } | undefined)?.error;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border bg-white p-5 dark:bg-gray-900">
        <h1 className="mb-4 text-lg font-semibold">Add new vehicle category</h1>
        {error ? <p className="mb-3 text-sm text-red-600">{error}</p> : null}
        <CategoryForm />
      </div>

      <div className="rounded-2xl border bg-white p-5 dark:bg-gray-900">
        <h2 className="mb-4 text-lg font-semibold">Vehicle Categories</h2>
        {items.length === 0 ? (
          <p className="text-sm text-gray-500">No vehicle categories yet.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Max pax</TableHead>
                <TableHead>Daily</TableHead>
                <TableHead>Half-day</TableHead>
                <TableHead>Monthly</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <CategoryRow key={item.id} item={item} />
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}
