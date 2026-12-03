import { Outlet } from "react-router";
import type { Route } from "./+types/admin";
import { requireAdmin } from "~/lib/admin.server";
import { DashboardShell, type DashboardNavItem } from "~/components/dashboard/dashboard-shell";
import {
  LayoutDashboardIcon,
  StoreIcon,
  PackageBoxIcon,
  TicketIcon,
  UsersIcon,
} from "~/components/icons";

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireAdmin(request);
  return { user };
}

const NAV: DashboardNavItem[] = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboardIcon, end: true },
  { to: "/admin/vendors", label: "Vendors", icon: StoreIcon },
  { to: "/admin/packages", label: "Packages", icon: PackageBoxIcon },
  { to: "/admin/bookings", label: "Bookings", icon: TicketIcon },
  { to: "/admin/guides", label: "Guides", icon: UsersIcon },
];

export default function AdminLayout({ loaderData }: Route.ComponentProps) {
  return (
    <DashboardShell title="Admin" navItems={NAV} user={loaderData.user}>
      <Outlet />
    </DashboardShell>
  );
}
