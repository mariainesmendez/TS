import { Form, data } from "react-router";
import type { Route } from "./+types/admin.users";
import { requireAdmin, listAllUsers, adminUpdateUser } from "~/lib/admin.server";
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
  return [{ title: "Users — Tripshor Admin" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  const users = await listAllUsers();
  return { users };
}

export async function action({ request }: Route.ActionArgs) {
  await requireAdmin(request);
  const form = await request.formData();
  const userId = String(form.get("userId") ?? "");
  const name = String(form.get("name") ?? "").trim();
  const role = String(form.get("role") ?? "");

  if (!userId || !name || !["customer", "vendor", "admin"].includes(role)) {
    return data({ error: "Invalid request." }, { status: 400 });
  }

  await adminUpdateUser(userId, { name, role: role as "customer" | "vendor" | "admin" });
  return null;
}

const ROLE_VARIANT: Record<string, "default" | "secondary" | "outline"> = {
  admin: "default",
  vendor: "secondary",
  customer: "outline",
};

export default function AdminUsers({ loaderData }: Route.ComponentProps) {
  const { users } = loaderData;

  return (
    <div className="rounded-2xl border bg-white p-5 dark:bg-gray-900">
      <h1 className="mb-1 text-lg font-semibold">Users</h1>
      <p className="mb-4 text-sm text-gray-500">
        Every signed-up account — customers, vendors and admins alike. This is also where
        community members live; there's no separate account type for posting in the community.
      </p>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Joined</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((u) => (
            <TableRow key={u.id}>
              <TableCell className="font-medium">{u.name}</TableCell>
              <TableCell className="text-sm text-gray-500">{u.email}</TableCell>
              <TableCell>
                <Badge variant={ROLE_VARIANT[u.role] ?? "outline"}>{u.role}</Badge>
              </TableCell>
              <TableCell className="text-sm text-gray-500">
                {new Date(u.createdAt).toLocaleDateString()}
              </TableCell>
              <TableCell className="text-right">
                <Form method="post" className="flex flex-wrap items-center justify-end gap-1.5">
                  <input type="hidden" name="userId" value={u.id} />
                  <Input name="name" defaultValue={u.name} className="h-8 w-32" />
                  <select
                    name="role"
                    defaultValue={u.role}
                    className="h-8 rounded-lg border border-input bg-transparent px-2 text-sm outline-none dark:bg-input/30"
                  >
                    <option value="customer">customer</option>
                    <option value="vendor">vendor</option>
                    <option value="admin">admin</option>
                  </select>
                  <Button type="submit" size="sm" variant="ghost">
                    Save
                  </Button>
                </Form>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
