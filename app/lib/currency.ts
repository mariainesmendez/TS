import { useOutletContext } from "react-router";

// Static, approximate USD exchange rates for display only (all prices are
// stored in USD cents per CLAUDE.md). Actual charges still go through
// Stripe/PayPal or Khalti/eSewa in whatever currency those support — this
// just shows visitors a number in their own currency. Rates should be
// refreshed periodically; they are not live.
export const CURRENCIES = [
  { code: "USD", label: "US Dollar", flag: "🇺🇸", rate: 1 },
  { code: "NPR", label: "Nepali Rupee", flag: "🇳🇵", rate: 133 },
  { code: "AUD", label: "Australian Dollar", flag: "🇦🇺", rate: 1.53 },
  { code: "CAD", label: "Canadian Dollar", flag: "🇨🇦", rate: 1.39 },
  { code: "GBP", label: "British Pound", flag: "🇬🇧", rate: 0.79 },
  { code: "EUR", label: "Euro", flag: "🇪🇺", rate: 0.92 },
  { code: "INR", label: "Indian Rupee", flag: "🇮🇳", rate: 83 },
] as const;

export type CurrencyCode = (typeof CURRENCIES)[number]["code"];

export const DEFAULT_CURRENCY: CurrencyCode = "USD";
export const CURRENCY_COOKIE = "currency";

const RATES = Object.fromEntries(CURRENCIES.map((c) => [c.code, c.rate])) as Record<
  CurrencyCode,
  number
>;

const EUROZONE_COUNTRIES = new Set([
  "AT", "BE", "CY", "EE", "FI", "FR", "DE", "GR", "IE", "IT",
  "LV", "LT", "LU", "MT", "NL", "PT", "SK", "SI", "ES", "HR",
]);

const COUNTRY_CURRENCY: Record<string, CurrencyCode> = {
  NP: "NPR",
  AU: "AUD",
  CA: "CAD",
  GB: "GBP",
  IN: "INR",
};

export function isCurrencyCode(value: string | null | undefined): value is CurrencyCode {
  return !!value && CURRENCIES.some((c) => c.code === value);
}

// USD is the default for every country not listed above.
export function detectCurrency(countryCode: string | null | undefined): CurrencyCode {
  if (!countryCode) return DEFAULT_CURRENCY;
  const code = countryCode.toUpperCase();
  if (EUROZONE_COUNTRIES.has(code)) return "EUR";
  return COUNTRY_CURRENCY[code] ?? DEFAULT_CURRENCY;
}

// Reads the visitor's currency cookie if set, else detects it from
// Cloudflare's CF-IPCountry header (added to every request on their network).
export function currencyFromRequest(request: Request): CurrencyCode {
  const cookieHeader = request.headers.get("cookie") ?? "";
  const match = cookieHeader.match(/(?:^|;\s*)currency=([^;]+)/);
  const cookieValue = match ? decodeURIComponent(match[1]) : null;
  if (isCurrencyCode(cookieValue)) return cookieValue;
  return detectCurrency(request.headers.get("cf-ipcountry"));
}

export function convertFromUsdCents(usdCents: number, currency: CurrencyCode): number {
  return (usdCents / 100) * RATES[currency];
}

// Inverse of convertFromUsdCents — for turning a user-entered amount (e.g. a
// trip planner budget typed in NPR) into the USD cents every price in the
// database is stored as.
export function convertToUsdCents(amount: number, currency: CurrencyCode): number {
  return Math.round((amount / RATES[currency]) * 100);
}

export function formatPrice(usdCents: number, currency: CurrencyCode = DEFAULT_CURRENCY): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(convertFromUsdCents(usdCents, currency));
}

// Reads the visitor's currency set by the layout route's loader. Falls back
// to USD for any route rendered outside that layout (e.g. dashboards).
export function useCurrency(): CurrencyCode {
  const ctx = useOutletContext<{ currency?: CurrencyCode } | undefined>();
  return ctx?.currency ?? DEFAULT_CURRENCY;
}
