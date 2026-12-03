import { Link, useLocation } from "react-router";
import type { ComponentType, ReactNode, SVGProps } from "react";
import { cn } from "~/lib/utils";
import { SearchIcon, LogOutIcon } from "~/components/icons";
import { authClient } from "~/lib/auth-client";

export type DashboardNavItem = {
  to: string;
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  end?: boolean;
  children?: { to: string; label: string }[];
};

function isActive(pathname: string, item: { to: string; end?: boolean }) {
  return item.end ? pathname === item.to : pathname.startsWith(item.to);
}

export function DashboardShell({
  title,
  navItems,
  user,
  children,
}: {
  title: string;
  navItems: DashboardNavItem[];
  user: { name: string; email: string };
  children: ReactNode;
}) {
  const location = useLocation();
  const initials =
    user.name
      .split(" ")
      .map((p) => p[0])
      .filter(Boolean)
      .slice(0, 2)
      .join("")
      .toUpperCase() || "?";

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950">
      <aside className="hidden w-60 flex-none flex-col border-r bg-white dark:bg-gray-900 lg:flex">
        <div className="flex h-16 items-center gap-2 border-b px-6">
          <span className="text-lg font-bold text-orange-600">Tripshor</span>
          <span className="text-xs text-gray-400">{title}</span>
        </div>
        <nav className="flex-1 space-y-1 px-3 py-4">
          {navItems.map((item) => {
            const active = isActive(location.pathname, item);
            const Icon = item.icon;
            return (
              <div key={item.to}>
                <Link
                  to={item.to}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-orange-50 text-orange-600 dark:bg-orange-950/40"
                      : "text-gray-500 hover:bg-gray-50 hover:text-gray-900 dark:hover:bg-gray-800",
                  )}
                >
                  <Icon className="h-[18px] w-[18px]" />
                  {item.label}
                </Link>
                {item.children ? (
                  <div className="mt-1 ml-[21px] space-y-0.5 border-l pl-4">
                    {item.children.map((child) => {
                      const childActive = isActive(location.pathname, child);
                      return (
                        <Link
                          key={child.to}
                          to={child.to}
                          className={cn(
                            "block rounded-md px-2 py-1.5 text-sm transition-colors",
                            childActive
                              ? "font-medium text-orange-600"
                              : "text-gray-500 hover:text-gray-900 dark:hover:text-gray-200",
                          )}
                        >
                          {child.label}
                        </Link>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            );
          })}
        </nav>
        <div className="border-t p-3">
          <Link
            to="/"
            className="block rounded-lg px-3 py-2 text-xs text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
          >
            &larr; Back to Tripshor
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 flex-none items-center justify-between gap-4 border-b bg-white px-4 dark:bg-gray-900 sm:px-6">
          <div className="relative hidden max-w-xs flex-1 sm:block">
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              placeholder="Search"
              disabled
              className="w-full rounded-full border bg-gray-50 py-2 pl-9 pr-3 text-sm outline-none dark:bg-gray-800"
            />
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium">{user.name}</p>
              <p className="text-xs text-gray-400">{user.email}</p>
            </div>
            <div className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-orange-100 text-sm font-semibold text-orange-700 dark:bg-orange-900/40">
              {initials}
            </div>
            <button
              type="button"
              onClick={async () => {
                await authClient.signOut();
                window.location.href = "/";
              }}
              aria-label="Sign out"
              className="text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
            >
              <LogOutIcon className="h-5 w-5" />
            </button>
          </div>
        </header>

        <nav className="flex gap-1 overflow-x-auto border-b bg-white px-3 py-2 [-ms-overflow-style:none] [scrollbar-width:none] dark:bg-gray-900 lg:hidden [&::-webkit-scrollbar]:hidden">
          {navItems.map((item) => {
            const active = isActive(location.pathname, item);
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "flex flex-none items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium",
                  active
                    ? "bg-orange-50 text-orange-600"
                    : "text-gray-500 hover:bg-gray-50",
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <main className="flex-1 overflow-x-hidden p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
