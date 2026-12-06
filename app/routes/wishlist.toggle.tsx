import type { Route } from "./+types/wishlist.toggle";
import { requireUserOrRedirect } from "~/lib/session.server";
import { toggleWishlist } from "~/lib/wishlist.server";

export async function action({ request }: Route.ActionArgs) {
  const user = await requireUserOrRedirect(request);
  const form = await request.formData();
  const packageId = String(form.get("packageId") ?? "").trim();
  if (!packageId) {
    return { ok: false };
  }

  const result = await toggleWishlist(user.id, packageId);
  return { ok: true, ...result };
}
