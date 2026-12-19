import { useEffect, useState } from "react";
import { Link, useFetcher } from "react-router";
import { Button } from "~/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "~/components/ui/sheet";
import { authClient } from "~/lib/auth-client";
import { ChevronDownIcon, MenuIcon, XCircleIcon, HeartIcon, LayoutDashboardIcon } from "~/components/icons";
import { Logo } from "~/components/logo";
import { CURRENCIES, DEFAULT_CURRENCY, type CurrencyCode } from "~/lib/currency";

function CurrencySwitcher({ currency, className }: { currency: CurrencyCode; className?: string }) {
  const fetcher = useFetcher();

  return (
    <fetcher.Form method="post" action="/currency/set" className={className}>
      <select
        name="currency"
        defaultValue={currency}
        onChange={(e) => e.currentTarget.form?.requestSubmit()}
        aria-label="Currency"
        className="rounded-md border border-gray-200 bg-transparent py-1 pl-2 pr-1 text-sm font-medium text-gray-600 hover:border-gray-300 focus:outline-none dark:border-gray-800 dark:text-gray-300"
      >
        {CURRENCIES.map((c) => (
          <option key={c.code} value={c.code}>
            {c.flag} {c.code}
          </option>
        ))}
      </select>
    </fetcher.Form>
  );
}

type SessionUser = { name: string; role?: string | null } | null;

function accountHref(user: SessionUser) {
  if (user?.role === "admin") return "/admin";
  if (user?.role === "vendor") return "/vendor/dashboard";
  return "/account";
}

function accountLabel(user: SessionUser) {
  if (user?.role === "admin") return "Admin Dashboard";
  if (user?.role === "vendor") return "Vendor Dashboard";
  return "My Account";
}

type MenuItem = { name: string; image: string };

const REGIONS: MenuItem[] = [
  {
    name: "Everest Region",
    image: "https://images.unsplash.com/photo-1693717671076-374d59bc2ff2?w=400&q=80&auto=format&fit=crop",
  },
  {
    name: "Annapurna Region",
    image: "https://images.unsplash.com/photo-1516939884455-1445c8652f83?w=400&q=80&auto=format&fit=crop",
  },
  {
    name: "Manaslu Region",
    image: "https://images.unsplash.com/photo-1610912335893-b996d1743610?w=400&q=80&auto=format&fit=crop",
  },
  {
    name: "Mustang Region",
    image: "https://images.unsplash.com/photo-1513614835783-51537729c8ba?w=400&q=80&auto=format&fit=crop",
  },
  {
    name: "Langtang Region",
    image: "https://images.unsplash.com/photo-1657857051629-dac459639676?w=400&q=80&auto=format&fit=crop",
  },
];

const DESTINATIONS: MenuItem[] = [
  {
    name: "Kathmandu",
    image: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=400&q=80&auto=format&fit=crop",
  },
  {
    name: "Pokhara",
    image: "https://images.unsplash.com/photo-1686650195382-14f66757a69c?w=400&q=80&auto=format&fit=crop",
  },
  {
    name: "Chitwan",
    image: "https://images.unsplash.com/photo-1700366776973-20bda63d5b1a?w=400&q=80&auto=format&fit=crop",
  },
  {
    name: "Lumbini",
    image: "https://images.unsplash.com/photo-1553243173-a022fcf96e44?w=400&q=80&auto=format&fit=crop",
  },
];

function MegaMenuPanel({ heading, items }: { heading: string; items: MenuItem[] }) {
  return (
    <div className="absolute inset-x-0 top-full border-t bg-white shadow-lg dark:border-gray-800 dark:bg-gray-950">
      <div className="mx-auto max-w-6xl px-4 py-6">
        <p className="mb-4 text-xs font-semibold uppercase tracking-wide text-gray-400">
          {heading}
        </p>
        <div className="grid grid-cols-5 gap-4">
          {items.map((item) => (
            <Link
              key={item.name}
              to={`/search?subcategory=${encodeURIComponent(item.name)}`}
              className="group flex flex-col gap-2"
            >
              <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-gray-100">
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-full w-full object-cover transition-transform group-hover:scale-105"
                  loading="lazy"
                />
              </div>
              <span className="text-sm font-medium text-gray-700 group-hover:text-orange-600 dark:text-gray-300">
                {item.name}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

function AuthActions({
  user,
  loaded,
  variant = "desktop",
}: {
  user: SessionUser;
  loaded: boolean;
  variant?: "desktop" | "mobile";
}) {
  if (!loaded) return null;

  if (user) {
    if (variant === "mobile") {
      return (
        <>
          <Link
            to={accountHref(user)}
            className="flex items-center gap-2 rounded-md px-2 py-2 font-medium hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <LayoutDashboardIcon className="h-4 w-4" />
            {accountLabel(user)}
          </Link>
          <Button
            variant="outline"
            size="sm"
            onClick={async () => {
              await authClient.signOut();
              window.location.href = "/";
            }}
          >
            Sign out
          </Button>
        </>
      );
    }

    return (
      <>
        <Link
          to={accountHref(user)}
          className="hidden text-gray-500 hover:text-orange-600 sm:inline"
        >
          {user.name}
        </Link>
        <Button
          variant="outline"
          size="sm"
          onClick={async () => {
            await authClient.signOut();
            window.location.href = "/";
          }}
        >
          Sign out
        </Button>
      </>
    );
  }

  return (
    <>
      <Button asChild variant="ghost" size="sm">
        <Link to="/login">Sign in</Link>
      </Button>
      <Button asChild size="sm">
        <Link to="/signup">Sign up</Link>
      </Button>
    </>
  );
}

function MobileMenuSection({
  heading,
  items,
  open,
  onToggle,
  onNavigate,
}: {
  heading: string;
  items: MenuItem[];
  open: boolean;
  onToggle: () => void;
  onNavigate: () => void;
}) {
  return (
    <div className="mt-2 border-b pb-2">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-center justify-between py-2 text-xs font-semibold uppercase tracking-wide text-gray-400"
      >
        {heading}
        <ChevronDownIcon
          className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      <div
        className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="grid grid-cols-2 gap-2 pb-2">
            {items.map((item) => (
              <Link
                key={item.name}
                to={`/search?subcategory=${encodeURIComponent(item.name)}`}
                onClick={onNavigate}
                className="flex flex-col gap-1.5 rounded-md p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <div className="aspect-[4/3] w-full overflow-hidden rounded-md bg-gray-100">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
                <span className="text-xs font-medium">{item.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function SiteHeader({ currency = DEFAULT_CURRENCY }: { currency?: CurrencyCode }) {
  const [user, setUser] = useState<SessionUser>(null);
  const [loaded, setLoaded] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<"regions" | "destinations" | null>(null);
  const [mobileSection, setMobileSection] = useState<"regions" | "destinations" | null>(null);

  useEffect(() => {
    let cancelled = false;
    // Plain promise API (not the useSession hook) — the hook's internal
    // store subscription crashes during SSR in this setup, so we fetch the
    // session client-side only, after mount.
    authClient.getSession().then((res) => {
      if (!cancelled) {
        setUser(res.data?.user ?? null);
        setLoaded(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <header
      className="sticky top-0 z-40 border-b bg-white/90 backdrop-blur dark:bg-gray-950/90"
      onMouseLeave={() => setActiveMenu(null)}
    >
      <div className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3">
        <Link to="/" className="flex items-center">
          <Logo className="h-7" />
        </Link>

        <nav className="hidden flex-1 items-center gap-6 md:flex">
          <button
            onMouseEnter={() => setActiveMenu("regions")}
            aria-expanded={activeMenu === "regions"}
            className="flex items-center gap-1 text-sm font-medium text-gray-700 hover:text-orange-600 dark:text-gray-300"
          >
            Popular regions
            <ChevronDownIcon
              className={`h-3.5 w-3.5 transition-transform ${activeMenu === "regions" ? "rotate-180" : ""}`}
            />
          </button>
          <button
            onMouseEnter={() => setActiveMenu("destinations")}
            aria-expanded={activeMenu === "destinations"}
            className="flex items-center gap-1 text-sm font-medium text-gray-700 hover:text-orange-600 dark:text-gray-300"
          >
            Popular destinations
            <ChevronDownIcon
              className={`h-3.5 w-3.5 transition-transform ${activeMenu === "destinations" ? "rotate-180" : ""}`}
            />
          </button>
          <Link
            to="/flights"
            onMouseEnter={() => setActiveMenu(null)}
            className="text-sm font-medium text-gray-700 hover:text-orange-600 dark:text-gray-300"
          >
            Flights
          </Link>
          <Link
            to="/community"
            onMouseEnter={() => setActiveMenu(null)}
            className="text-sm font-medium text-gray-700 hover:text-orange-600 dark:text-gray-300"
          >
            Community
          </Link>
          <Link
            to="/trip-planner"
            onMouseEnter={() => setActiveMenu(null)}
            className="text-sm font-medium text-gray-700 hover:text-orange-600 dark:text-gray-300"
          >
            AI Trip Planner
          </Link>
          <Link
            to="/about"
            onMouseEnter={() => setActiveMenu(null)}
            className="text-sm font-medium text-gray-700 hover:text-orange-600 dark:text-gray-300"
          >
            About
          </Link>
        </nav>

        <div className="ml-auto hidden items-center gap-3 text-sm md:flex">
          <CurrencySwitcher currency={currency} />
          <Link
            to="/wishlist"
            aria-label="Wishlist"
            className="text-gray-500 hover:text-orange-600 dark:text-gray-400"
          >
            <HeartIcon className="h-5 w-5" />
          </Link>
          <AuthActions user={user} loaded={loaded} />
        </div>

        <Sheet
          open={mobileOpen}
          onOpenChange={(open) => {
            setMobileOpen(open);
            if (!open) setMobileSection(null);
          }}
        >
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              className="ml-auto md:hidden"
              aria-label="Open menu"
            >
              <MenuIcon className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" showCloseButton={false} className="p-0">
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <div className="flex items-center justify-between border-b p-4">
              <Logo className="h-6" />
              <button
                aria-label="Close menu"
                onClick={() => setMobileOpen(false)}
              >
                <XCircleIcon className="h-6 w-6 text-gray-500" />
              </button>
            </div>

            <nav className="flex flex-col gap-1 p-4 text-sm">
              <MobileMenuSection
                heading="Popular regions"
                items={REGIONS}
                open={mobileSection === "regions"}
                onToggle={() =>
                  setMobileSection((prev) => (prev === "regions" ? null : "regions"))
                }
                onNavigate={() => setMobileOpen(false)}
              />

              <MobileMenuSection
                heading="Popular destinations"
                items={DESTINATIONS}
                open={mobileSection === "destinations"}
                onToggle={() =>
                  setMobileSection((prev) => (prev === "destinations" ? null : "destinations"))
                }
                onNavigate={() => setMobileOpen(false)}
              />

              <Link
                to="/flights"
                onClick={() => setMobileOpen(false)}
                className="mt-4 rounded-md px-2 py-2 font-medium hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                Flights
              </Link>

              <Link
                to="/community"
                onClick={() => setMobileOpen(false)}
                className="rounded-md px-2 py-2 font-medium hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                Community
              </Link>

              <Link
                to="/trip-planner"
                onClick={() => setMobileOpen(false)}
                className="rounded-md px-2 py-2 font-medium hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                AI Trip Planner
              </Link>

              <Link
                to="/about"
                onClick={() => setMobileOpen(false)}
                className="rounded-md px-2 py-2 font-medium hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                About
              </Link>

              <Link
                to="/wishlist"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-md px-2 py-2 font-medium hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <HeartIcon className="h-4 w-4" />
                Wishlist
              </Link>

              <div className="mt-4 flex items-center justify-between rounded-md px-2 py-2 font-medium">
                Currency
                <CurrencySwitcher currency={currency} />
              </div>

              <div className="mt-2 flex flex-col gap-2 border-t pt-4">
                <AuthActions user={user} loaded={loaded} variant="mobile" />
              </div>
            </nav>
          </SheetContent>
        </Sheet>
      </div>

      {activeMenu === "regions" ? (
        <MegaMenuPanel heading="Popular regions" items={REGIONS} />
      ) : null}
      {activeMenu === "destinations" ? (
        <MegaMenuPanel heading="Popular destinations" items={DESTINATIONS} />
      ) : null}
    </header>
  );
}
