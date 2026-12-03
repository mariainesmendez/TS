import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Button } from "~/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "~/components/ui/sheet";
import { authClient } from "~/lib/auth-client";
import { ChevronDownIcon, MenuIcon, XCircleIcon } from "~/components/icons";

type SessionUser = { name: string } | null;

const REGIONS = [
  "Everest Region Trek",
  "Annapurna Region Trek",
  "Manaslu Region Trek",
  "Mustang Region Trek",
  "Langtang Region Trek",
] as const;

const DESTINATIONS = ["Kathmandu", "Pokhara", "Chitwan", "Lumbini"] as const;

function RegionsDropdown() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex items-center gap-1 text-sm font-medium text-gray-700 hover:text-orange-600 dark:text-gray-300">
          Popular regions
          <ChevronDownIcon className="h-3.5 w-3.5" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        {REGIONS.map((r) => (
          <DropdownMenuItem key={r} asChild>
            <Link to={`/search?subcategory=${encodeURIComponent(r)}`}>{r}</Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function DestinationsDropdown() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex items-center gap-1 text-sm font-medium text-gray-700 hover:text-orange-600 dark:text-gray-300">
          Popular destinations
          <ChevronDownIcon className="h-3.5 w-3.5" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        {DESTINATIONS.map((d) => (
          <DropdownMenuItem key={d} asChild>
            <Link to={`/search?subcategory=${encodeURIComponent(d)}`}>
              {d}
            </Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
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
    return (
      <>
        {variant === "desktop" ? (
          <span className="hidden text-gray-500 sm:inline">{user.name}</span>
        ) : null}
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
      <Button asChild size="sm" className="bg-orange-600 hover:bg-orange-700">
        <Link to="/signup">Sign up</Link>
      </Button>
    </>
  );
}

export function SiteHeader() {
  const [user, setUser] = useState<SessionUser>(null);
  const [loaded, setLoaded] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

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
    <header className="sticky top-0 z-40 border-b bg-white/90 backdrop-blur dark:bg-gray-950/90">
      <div className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3">
        <Link to="/" className="text-xl font-bold tracking-tight text-orange-600">
          Tripshor
        </Link>

        <nav className="hidden flex-1 items-center gap-6 md:flex">
          <RegionsDropdown />
          <DestinationsDropdown />
          <Link
            to="/about"
            className="text-sm font-medium text-gray-700 hover:text-orange-600 dark:text-gray-300"
          >
            About
          </Link>
        </nav>

        <div className="ml-auto hidden items-center gap-2 text-sm md:flex">
          <AuthActions user={user} loaded={loaded} />
        </div>

        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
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
              <span className="text-lg font-bold text-orange-600">
                Tripshor
              </span>
              <button
                aria-label="Close menu"
                onClick={() => setMobileOpen(false)}
              >
                <XCircleIcon className="h-6 w-6 text-gray-500" />
              </button>
            </div>

            <nav className="flex flex-col gap-1 p-4 text-sm">
              <p className="mt-2 mb-1 text-xs font-semibold uppercase text-gray-400">
                Popular regions
              </p>
              {REGIONS.map((r) => (
                <Link
                  key={r}
                  to={`/search?subcategory=${encodeURIComponent(r)}`}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-md px-2 py-2 hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  {r}
                </Link>
              ))}

              <p className="mt-4 mb-1 text-xs font-semibold uppercase text-gray-400">
                Popular destinations
              </p>
              {DESTINATIONS.map((d) => (
                <Link
                  key={d}
                  to={`/search?subcategory=${encodeURIComponent(d)}`}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-md px-2 py-2 hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  {d}
                </Link>
              ))}

              <Link
                to="/about"
                onClick={() => setMobileOpen(false)}
                className="mt-4 rounded-md px-2 py-2 font-medium hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                About
              </Link>

              <div className="mt-4 flex flex-col gap-2 border-t pt-4">
                <AuthActions user={user} loaded={loaded} variant="mobile" />
              </div>
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
