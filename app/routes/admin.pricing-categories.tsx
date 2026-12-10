import { data } from "react-router";
import type { Route } from "./+types/admin.pricing-categories";
import { pricingCategoriesApi } from "~/lib/taxonomies.server";
import { requireAdmin } from "~/lib/admin.server";
import { TaxonomyListPage } from "~/components/admin/taxonomy-list";

export function meta() {
  return [{ title: "Pricing Categories — Tripshor Admin" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  const items = await pricingCategoriesApi.list();
  return { items };
}

export async function action({ request }: Route.ActionArgs) {
  await requireAdmin(request);
  const form = await request.formData();
  const intent = String(form.get("intent") ?? "");

  if (intent === "delete") {
    const id = String(form.get("id") ?? "");
    if (id) await pricingCategoriesApi.remove(id);
    return null;
  }

  const name = String(form.get("name") ?? "").trim();
  const description = String(form.get("description") ?? "").trim();
  if (!name) {
    return data({ error: "Name is required." }, { status: 400 });
  }

  if (intent === "update") {
    const id = String(form.get("id") ?? "");
    if (id) await pricingCategoriesApi.update(id, { name, description: description || undefined });
    return null;
  }

  await pricingCategoriesApi.create({ name, description: description || undefined });
  return null;
}

export default function AdminPricingCategories({ loaderData, actionData }: Route.ComponentProps) {
  const error = (actionData as { error?: string } | undefined)?.error;
  return <TaxonomyListPage title="Pricing Categories" items={loaderData.items} error={error} />;
}
