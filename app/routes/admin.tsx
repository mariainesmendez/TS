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
  FileTextIcon,
} from "~/components/icons";

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireAdmin(request);
  return { user };
}

const NAV: DashboardNavItem[] = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboardIcon, end: true },
  { to: "/admin/vendors", label: "Vendors", icon: StoreIcon },
  {
    to: "/admin/packages",
    label: "Packages",
    icon: PackageBoxIcon,
    children: [
      { to: "/admin/destination", label: "Destination" },
      { to: "/admin/activities", label: "Activities" },
      { to: "/admin/types", label: "Types" },
      { to: "/admin/services", label: "Services" },
      { to: "/admin/pricing-categories", label: "Pricing Categories" },
    ],
  },
  { to: "/admin/bookings", label: "Bookings", icon: TicketIcon },
  { to: "/admin/guides", label: "Guides", icon: UsersIcon },
  { to: "/admin/pages", label: "Pages", icon: FileTextIcon },
];

export default function AdminLayout({ loaderData }: Route.ComponentProps) {
  return (
    <DashboardShell title="Admin" navItems={NAV} user={loaderData.user}>
      <Outlet />
    </DashboardShell>
  );
}
