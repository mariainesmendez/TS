export function formatPrice(cents: number, currency = "USD") {
  if (!cents) return "Price on request";
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: cents % 100 === 0 ? 0 : 2,
    }).format(cents / 100);
  } catch {
    return `${currency} ${(cents / 100).toFixed(2)}`;
  }
}

export function formatDate(ymd: string) {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function toYmd(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export const STATUS_COLORS: Record<string, string> = {
  pending: "#B45309",
  confirmed: "#15803D",
  completed: "#1D4ED8",
  cancelled: "#6B7280",
  refunded: "#6B7280",
  draft: "#6B7280",
  published: "#15803D",
  archived: "#6B7280",
  approved: "#15803D",
  suspended: "#B91C1C",
  rejected: "#B91C1C",
};

export function vehiclePrice(v: { isFromPrice: boolean; priceCents: number; priceUnit: "vehicle" | "person" }) {
  return `${v.isFromPrice ? "From " : ""}${formatPrice(v.priceCents)} / ${v.priceUnit === "person" ? "person" : "vehicle"}`;
}

export const GUIDE_TYPE: Record<"guide" | "porter" | "guide_porter", string> = {
  guide: "Guide",
  porter: "Porter",
  guide_porter: "Guide & porter",
};
