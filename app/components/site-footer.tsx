import { Link } from "react-router";
import {
  ArrowUpIcon,
  FacebookIcon,
  InstagramIcon,
  TiktokIcon,
} from "~/components/icons";
import { CATEGORIES } from "~/lib/constants";

const SOCIAL_LINKS = [
  { label: "Facebook", href: "https://facebook.com", icon: FacebookIcon },
  { label: "Instagram", href: "https://instagram.com", icon: InstagramIcon },
  { label: "TikTok", href: "https://tiktok.com", icon: TiktokIcon },
] as const;

function PaymentLogo({ name }: { name: string }) {
  switch (name) {
    case "Visa":
      return (
        <span className="flex h-7 w-11 items-center justify-center rounded border bg-white text-[11px] font-black italic tracking-tight text-blue-700 dark:bg-gray-950">
          VISA
        </span>
      );
    case "Mastercard":
      return (
        <span className="flex h-7 w-11 items-center justify-center rounded border bg-white dark:bg-gray-950">
          <svg viewBox="0 0 32 20" className="h-4 w-7">
            <circle cx="12" cy="10" r="8" fill="#EB001B" />
            <circle cx="20" cy="10" r="8" fill="#F79E1B" fillOpacity="0.9" />
          </svg>
        </span>
      );
    case "PayPal":
      return (
        <span className="flex h-7 w-11 items-center justify-center rounded border bg-white text-[10px] font-bold dark:bg-gray-950">
          <span className="text-blue-800">Pay</span>
          <span className="text-sky-500">Pal</span>
        </span>
      );
    case "Khalti":
      return (
        <span className="flex h-7 w-16 items-center justify-center rounded border bg-purple-700 text-[11px] font-bold text-white">
          Khalti
        </span>
      );
    case "eSewa":
      return (
        <span className="flex h-7 w-16 items-center justify-center rounded border bg-green-600 text-[11px] font-bold text-white">
          eSewa
        </span>
      );
    default:
      return null;
  }
}

const PAYMENT_CHANNELS = ["Visa", "Mastercard", "PayPal", "Khalti", "eSewa"];

const DESTINATIONS = [
  "Everest Region Trek",
  "Annapurna Region Trek",
  "Kathmandu",
  "Pokhara",
  "Chitwan",
] as const;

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
                <Link
                  to={
                    c.value === "heli_tour"
                      ? "/transport?tab=heli_tour"
                      : c.value === "vehicles"
                        ? "/transport"
                        : c.value === "guide_porter"
                          ? "/guides"
                          : `/search?category=${c.value}`
                  }
                  className="hover:underline"
                >
                  {c.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-semibold text-gray-900 dark:text-gray-100">
            Popular in Nepal
          </h3>
          <ul className="mt-3 space-y-2 text-gray-500">
            {DESTINATIONS.map((d) => (
              <li key={d}>
                <Link
                  to={`/search?subcategory=${encodeURIComponent(d)}`}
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
              <Link to="/guides/apply" className="hover:underline">
                Become a Guide or Porter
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
              <PaymentLogo key={p} name={p} />
            ))}
          </div>
        </div>
      </div>

      <div className="border-t">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 text-xs text-gray-500">
          <p>&copy; {new Date().getFullYear()} Tripshor. All rights reserved.</p>
          <div className="flex items-center gap-3">
            {SOCIAL_LINKS.map(({ label, href, icon: Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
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
