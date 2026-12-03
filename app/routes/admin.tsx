import { Link, Outlet, useLocation } from "react-router";
import type { Route } from "./+types/admin";
import { requireAdmin } from "~/lib/admin.server";
import { cn } from "~/lib/utils";

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  return null;
}

const NAV = [
  { to: "/admin", label: "Overview", end: true },
  { to: "/admin/vendors", label: "Vendors" },
  { to: "/admin/packages", label: "Packages" },
  { to: "/admin/bookings", label: "Bookings" },
  { to: "/admin/guides", label: "Guides" },
];

export default function AdminLayout() {
  const location = useLocation();

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="mb-4 text-xl font-bold">Admin</h1>
      <nav className="mb-6 flex gap-4 border-b text-sm">
        {NAV.map((item) => {
          const active = item.end
            ? location.pathname === item.to
            : location.pathname.startsWith(item.to);
          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "border-b-2 px-1 pb-2",
                active
                  ? "border-orange-600 font-medium text-orange-600"
                  : "border-transparent text-gray-500 hover:text-gray-900",
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
      <Outlet />
    </div>
  );
}
