import { Link } from "react-router";
import {
  ArrowUpIcon,
  FacebookIcon,
  InstagramIcon,
  TiktokIcon,
  PhoneIcon,
  MailIcon,
  AppleIcon,
  GooglePlayIcon,
} from "~/components/icons";
import { CATEGORIES } from "~/lib/constants";

export const SUPPORT_PHONE = "+977 980-9208687";
export const SUPPORT_PHONE_HREF = "+9779809208687";
export const SUPPORT_EMAIL = "contact@tripshor.com";

const SOCIAL_LINKS = [
  { label: "Facebook", href: "https://facebook.com/tripshor", icon: FacebookIcon },
  { label: "Instagram", href: "https://instagram.com/trip.shor", icon: InstagramIcon },
  { label: "TikTok", href: "https://tiktok.com/@tripshor", icon: TiktokIcon },
] as const;

function PaymentLogo({ name }: { name: string }) {
  switch (name) {
    case "Visa":
      return (
        <span className="flex h-7 w-11 items-center justify-center rounded bg-white text-[11px] font-black italic tracking-tight text-blue-700">
          VISA
        </span>
      );
    case "Mastercard":
      return (
        <span className="flex h-7 w-11 items-center justify-center rounded bg-white">
          <svg viewBox="0 0 32 20" className="h-4 w-7">
            <circle cx="12" cy="10" r="8" fill="#EB001B" />
            <circle cx="20" cy="10" r="8" fill="#F79E1B" fillOpacity="0.9" />
          </svg>
        </span>
      );
    case "PayPal":
      return (
        <span className="flex h-7 w-11 items-center justify-center rounded bg-white text-[10px] font-bold">
          <span className="text-blue-800">Pay</span>
          <span className="text-sky-500">Pal</span>
        </span>
      );
    default:
      return null;
  }
}

const PAYMENT_CHANNELS = ["Visa", "Mastercard", "PayPal"];

const DESTINATIONS = [
  "Everest Region",
  "Annapurna Region",
  "Kathmandu",
  "Pokhara",
  "Chitwan",
] as const;

export function SiteFooter() {
  return (
    <footer className="relative" style={{ backgroundColor: "#1A2B49" }}>
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-4 py-12 text-sm sm:grid-cols-4">
        <div>
          <h3 className="text-base font-medium text-white">Explore</h3>
          <ul className="mt-4 space-y-2.5 text-[#C3CBDA]">
            {CATEGORIES.map((c) => (
              <li key={c.value}>
                <Link
                  to={
                    c.value === "heli_tour"
                      ? "/heli-tour"
                      : c.value === "vehicles"
                        ? "/car-rentals"
                        : c.value === "guide_porter"
                          ? "/guides"
                          : c.value === "spa_massages"
                            ? "/spa-massages"
                            : `/search?category=${c.value}`
                  }
                  className="hover:text-white hover:underline"
                >
                  {c.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-base font-medium text-white">
            Popular in Nepal
          </h3>
          <ul className="mt-4 space-y-2.5 text-[#C3CBDA]">
            {DESTINATIONS.map((d) => (
              <li key={d}>
                <Link
                  to={`/search?subcategory=${encodeURIComponent(d)}`}
                  className="hover:text-white hover:underline"
                >
                  {d}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Mobile apps section removed for now */}
        <div className="hidden border-t border-white/10 pt-6 sm:border-t-0 sm:pt-0">
          <h3 className="text-base font-medium text-white">Mobile</h3>
          <p className="mt-4 text-[#C3CBDA]">Coming soon</p>
          <div className="mt-3 flex flex-col gap-2.5">
            <div className="flex items-center gap-2.5 rounded-lg bg-black px-3 py-2">
              <GooglePlayIcon className="h-6 w-6 shrink-0 text-white" />
              <div className="leading-tight">
                <p className="text-[9px] text-gray-300">GET IT ON</p>
                <p className="text-sm font-semibold text-white">Google Play</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 rounded-lg bg-black px-3 py-2">
              <AppleIcon className="h-6 w-6 shrink-0 text-white" />
              <div className="leading-tight">
                <p className="text-[9px] text-gray-300">Download on the</p>
                <p className="text-sm font-semibold text-white">App Store</p>
              </div>
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-base font-medium text-white">Company</h3>
          <ul className="mt-4 space-y-2.5 text-[#C3CBDA]">
            <li>
              <Link to="/about" className="hover:text-white hover:underline">
                About us
              </Link>
            </li>
            <li>
              <Link to="/trip-planner" className="hover:text-white hover:underline">
                AI Trip Planner
              </Link>
            </li>
            <li>
              <Link to="/flights" className="hover:text-white hover:underline">
                Flights
              </Link>
            </li>
            <li>
              <Link to="/vendor" className="hover:text-white hover:underline">
                Become a vendor
              </Link>
            </li>
            <li>
              <Link
                to="/guides/apply"
                className="hover:text-white hover:underline"
              >
                Become a Guide or Porter
              </Link>
            </li>
            <li>
              <Link to="/journal" className="hover:text-white hover:underline">
                Journal
              </Link>
            </li>
            <li>
              <Link to="/hotels" className="hover:text-white hover:underline">
                Hotels
              </Link>
            </li>
            <li>
              <Link to="/privacy-policy" className="hover:text-white hover:underline">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link to="/terms-conditions" className="hover:text-white hover:underline">
                Terms &amp; Conditions
              </Link>
            </li>
            <li>
              <Link to="/refund-returns-policy" className="hover:text-white hover:underline">
                Refund &amp; Returns Policy
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-base font-medium text-white">Contact us</h3>
          <ul className="mt-4 space-y-2.5 text-[#C3CBDA]">
            <li>
              <a
                href={`tel:${SUPPORT_PHONE_HREF}`}
                className="flex items-center gap-2 hover:text-white hover:underline"
              >
                <PhoneIcon className="h-4 w-4 shrink-0" />
                {SUPPORT_PHONE}
              </a>
            </li>
            <li>
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="flex min-w-0 items-center gap-2 hover:text-white hover:underline"
              >
                <MailIcon className="h-4 w-4 shrink-0" />
                <span className="break-all">{SUPPORT_EMAIL}</span>
              </a>
            </li>
          </ul>

          <h3 className="mt-6 text-base font-medium text-white">
            Payment methods
          </h3>
          <div className="mt-4 flex flex-wrap gap-2">
            {PAYMENT_CHANNELS.map((p) => (
              <PaymentLogo key={p} name={p} />
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 text-xs text-[#C3CBDA]">
          <p>&copy; {new Date().getFullYear()} Tripshor. All rights reserved.</p>
          <div className="flex items-center gap-3">
            {SOCIAL_LINKS.map(({ label, href, icon: Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="text-[#C3CBDA] hover:text-white"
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
        className="absolute -top-5 right-4 flex h-10 w-10 items-center justify-center rounded-full border bg-white shadow-sm hover:shadow-md sm:right-6"
      >
        <ArrowUpIcon className="h-4 w-4 text-gray-600" />
      </a>
    </footer>
  );
}
