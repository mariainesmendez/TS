import { redirect } from "react-router";
import type { Route } from "./+types/transport";

// The old tabbed /transport hub was replaced by four dedicated pages
// (/transports, /car-rentals, /airport-transfers, /heli-tour). Keep this
// path alive as a permanent redirect for anyone with the old link bookmarked.
export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const tab = url.searchParams.get("tab");
  throw redirect(tab === "heli_tour" ? "/heli-tour" : "/transports", 301);
}
