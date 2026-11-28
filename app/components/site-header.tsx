import { Link, Form } from "react-router";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";

export function SiteHeader() {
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
          <Button asChild variant="outline" size="sm">
            <Link to="/login">Sign in</Link>
          </Button>
        </nav>
      </div>
    </header>
  );
}
