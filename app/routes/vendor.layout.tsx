import { Outlet } from "react-router";
import type { Route } from "./+types/vendor.layout";
import { requireVendor } from "~/lib/vendor.server";
import { DashboardShell, type DashboardNavItem } from "~/components/dashboard/dashboard-shell";
import { LayoutDashboardIcon, TicketIcon, PlusIcon } from "~/components/icons";

export async function loader({ request }: Route.LoaderArgs) {
  const { user } = await requireVendor(request);
  return { user };
}

const NAV: DashboardNavItem[] = [
  { to: "/vendor/dashboard", label: "Dashboard", icon: LayoutDashboardIcon, end: true },
  { to: "/vendor/bookings", label: "Bookings", icon: TicketIcon },
  { to: "/vendor/packages/new", label: "Add package", icon: PlusIcon },
];

export default function VendorLayout({ loaderData }: Route.ComponentProps) {
  return (
    <DashboardShell title="Vendor" navItems={NAV} user={loaderData.user}>
      <Outlet />
    </DashboardShell>
  );
}
