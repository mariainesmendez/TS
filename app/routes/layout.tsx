import { Outlet } from "react-router";
import type { Route } from "./+types/layout";
import { SiteHeader } from "~/components/site-header";
import { SiteFooter } from "~/components/site-footer";
import { currencyFromRequest } from "~/lib/currency";

export function loader({ request }: Route.LoaderArgs) {
  return { currency: currencyFromRequest(request) };
}

export default function SiteLayout({ loaderData }: Route.ComponentProps) {
  return (
    <div id="top" className="flex min-h-screen flex-col">
      <SiteHeader currency={loaderData.currency} />
      <main className="flex-1">
        <Outlet context={{ currency: loaderData.currency }} />
      </main>
      <SiteFooter />
    </div>
  );
}
