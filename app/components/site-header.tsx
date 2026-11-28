import { useEffect, useState } from "react";
import { Link, Form } from "react-router";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { authClient } from "~/lib/auth-client";

type SessionUser = { name: string } | null;

export function SiteHeader() {
  const [user, setUser] = useState<SessionUser>(null);
  const [loaded, setLoaded] = useState(false);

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
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
        <Link to="/" className="text-xl font-bold tracking-tight text-orange-600">
          Tripshor
        </Link>

        <Form method="get" action="/search" className="flex-1">
          <div className="relative mx-auto max-w-xl">
            <Input
              type="search"
              name="q"
              placeholder="Search destinations, tours, activities..."
              className="h-10 rounded-full pl-4"
            />
          </div>
        </Form>

        <nav className="flex items-center gap-2 text-sm">
          <Button asChild variant="ghost" size="sm">
            <Link to="/vendor">Become a vendor</Link>
          </Button>

          {!loaded ? null : user ? (
            <>
              <span className="hidden text-gray-500 sm:inline">{user.name}</span>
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
          ) : (
            <Button asChild variant="outline" size="sm">
              <Link to="/login">Sign in</Link>
            </Button>
          )}
        </nav>
      </div>
    </header>
  );
}
