import { Link } from "react-router";
import { ArrowUpIcon } from "~/components/icons";
import { DESTINATIONS, CATEGORIES } from "~/lib/constants";

const PAYMENT_CHANNELS = ["Visa", "Mastercard", "PayPal", "Khalti", "eSewa"];

export function SiteFooter() {
  return (
    <footer className="relative border-t bg-gray-50 dark:bg-gray-900">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-4 py-10 text-sm sm:grid-cols-4">
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-gray-100">
            Explore
          </h3>
          <ul className="mt-3 space-y-2 text-gray-500">
            {CATEGORIES.map((c) => (
              <li key={c.value}>
                <Link to={`/search?category=${c.value}`} className="hover:underline">
                  {c.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-semibold text-gray-900 dark:text-gray-100">
            Destinations
          </h3>
          <ul className="mt-3 space-y-2 text-gray-500">
            {DESTINATIONS.map((d) => (
              <li key={d}>
                <Link
                  to={`/search?destination=${encodeURIComponent(d)}`}
                  className="hover:underline"
                >
                  {d}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-semibold text-gray-900 dark:text-gray-100">
            Tripshor
          </h3>
          <ul className="mt-3 space-y-2 text-gray-500">
            <li>
              <Link to="/about" className="hover:underline">
                About us
              </Link>
            </li>
            <li>
              <Link to="/vendor" className="hover:underline">
                Become a vendor
              </Link>
            </li>
            <li>
              <Link to="/login" className="hover:underline">
                Sign in
              </Link>
            </li>
            <li>
              <Link to="/signup" className="hover:underline">
                Create account
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-semibold text-gray-900 dark:text-gray-100">
            Payment channels
          </h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {PAYMENT_CHANNELS.map((p) => (
              <span
                key={p}
                className="rounded border bg-white px-2 py-1 text-xs font-medium text-gray-600 dark:bg-gray-950 dark:text-gray-300"
              >
                {p}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 text-xs text-gray-500">
          <p>&copy; {new Date().getFullYear()} Tripshor. All rights reserved.</p>
        </div>
      </div>

      <a
        href="#top"
        aria-label="Back to top"
        className="absolute -top-5 right-4 flex h-10 w-10 items-center justify-center rounded-full border bg-white shadow-sm hover:shadow-md dark:bg-gray-950 sm:right-6"
      >
        <ArrowUpIcon className="h-4 w-4 text-gray-600 dark:text-gray-300" />
      </a>
    </footer>
  );
}
