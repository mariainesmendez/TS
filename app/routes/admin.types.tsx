import { data } from "react-router";
import type { Route } from "./+types/admin.types";
import { packageTypesApi } from "~/lib/taxonomies.server";
import { requireAdmin } from "~/lib/admin.server";
import { TaxonomyListPage } from "~/components/admin/taxonomy-list";

export function meta() {
  return [{ title: "Package Types — Tripshor Admin" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  const items = await packageTypesApi.list();
  return { items };
}

export async function action({ request }: Route.ActionArgs) {
  await requireAdmin(request);
  const form = await request.formData();
  const intent = String(form.get("intent") ?? "");

  if (intent === "delete") {
    const id = String(form.get("id") ?? "");
    if (id) await packageTypesApi.remove(id);
    return null;
  }

  const name = String(form.get("name") ?? "").trim();
  const description = String(form.get("description") ?? "").trim();
  const slug = String(form.get("slug") ?? "").trim();
  const title = String(form.get("title") ?? "").trim();
  if (!name) {
    return data({ error: "Name is required." }, { status: 400 });
  }

  const input = { name, description: description || undefined, slug: slug || undefined, title: title || undefined };

  if (intent === "update") {
    const id = String(form.get("id") ?? "");
    if (id) await packageTypesApi.update(id, input);
    return null;
  }

  await packageTypesApi.create(input);
  return null;
}

export default function AdminTypes({ loaderData, actionData }: Route.ComponentProps) {
  const error = (actionData as { error?: string } | undefined)?.error;
  return <TaxonomyListPage title="Types" items={loaderData.items} error={error} />;
}
