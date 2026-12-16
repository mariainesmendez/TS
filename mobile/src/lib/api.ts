import { Platform } from "react-native";
import { readToken, writeToken } from "./token";

/**
 * Base URL of the Tripshor Worker. Defaults to production; point it at a
 * local `npm run dev` with EXPO_PUBLIC_API_URL=http://localhost:5173 in
 * mobile/.env.local (Android emulator: http://10.0.2.2:5173).
 */
export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? "https://tripshor.com").replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    public detail?: unknown,
  ) {
    super(code);
  }
}

let unauthorizedHandler: (() => void) | null = null;
export function onUnauthorized(fn: () => void) {
  unauthorizedHandler = fn;
}

async function request<T>(path: string, init: RequestInit & { json?: unknown } = {}): Promise<T> {
  const token = await readToken();
  const headers: Record<string, string> = { Accept: "application/json" };
  // Better Auth only accepts sign-in from trusted origins; the app identifies
  // itself by its URL scheme. (Browsers ignore this header — on web the real
  // page origin is sent instead.)
  if (Platform.OS !== "web") headers.Origin = "tripshor://";
  if (token) headers.Authorization = `Bearer ${token}`;
  if (init.json !== undefined) headers["Content-Type"] = "application/json";

  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: { ...headers, ...(init.headers as Record<string, string> | undefined) },
    body: init.json !== undefined ? JSON.stringify(init.json) : init.body,
  });

  const newToken = res.headers.get("set-auth-token");
  if (newToken) await writeToken(newToken);

  const body = res.headers.get("content-type")?.includes("json") ? await res.json() : null;
  if (!res.ok) {
    if (res.status === 401 && token) unauthorizedHandler?.();
    throw new ApiError(res.status, body?.error ?? body?.code ?? "request_failed", body?.detail ?? body?.message);
  }
  return body as T;
}

/**
 * Uploads a photo to R2 through the site's /api/upload/image endpoint and
 * returns the object key to save on the record. Vendors may only use the
 * "packages" folder.
 */
async function uploadImage(asset: { uri: string; mimeType?: string; fileName?: string | null; file?: File }, folder: string) {
  const form = new FormData();
  if (asset.file) {
    form.append("photo", asset.file);
  } else {
    // React Native's FormData accepts a { uri, name, type } descriptor for files.
    form.append("photo", { uri: asset.uri, name: asset.fileName ?? "photo.jpg", type: asset.mimeType ?? "image/jpeg" } as unknown as Blob);
  }
  form.append("folder", folder);
  return request<{ key: string }>("/api/upload/image", { method: "POST", body: form });
}

export const api = {
  upload: uploadImage,
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, json?: unknown) => request<T>(path, { method: "POST", json: json ?? {} }),
  patch: <T>(path: string, json: unknown) => request<T>(path, { method: "PATCH", json }),
};

/** Human-readable message for an API failure. */
export function errorMessage(err: unknown): string {
  if (err instanceof ApiError) {
    const known: Record<string, string> = {
      unauthorized: "Please sign in to continue.",
      not_found: "We couldn't find that.",
      sold_out: "Not enough spots left on that date.",
      too_many_travellers: "That option has a lower traveller limit.",
      date_in_past: "Pick a date in the future.",
      vendor_not_approved: "Tripshor must approve your vendor account before you can publish.",
      already_vendor: "This account already has a vendor profile.",
      INVALID_EMAIL_OR_PASSWORD: "Wrong email or password.",
      USER_ALREADY_EXISTS: "An account with this email already exists.",
      USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "An account with this email already exists.",
      PASSWORD_TOO_SHORT: "Password must be at least 8 characters.",
      invalid_input: "Please check the highlighted fields.",
    };
    if (known[err.code]) return known[err.code];
    if (typeof err.detail === "string") return err.detail;
    return "Something went wrong. Please try again.";
  }
  return "Can't reach Tripshor. Check your connection.";
}

// ---- response types (mirror workers/api/mobile.ts) ----

export type PackageCard = {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  destination: string;
  category: string;
  subcategory: string | null;
  duration: string | null;
  basePriceCents: number;
  currency: string;
  ratingAvg: number;
  ratingCount: number;
  coverImageUrl: string | null;
  wishlisted: boolean;
};

export type Category = { value: string; label: string; icon: string };

export type PackageDetail = {
  package: PackageCard & {
    description: string | null;
    highlights: string[];
    itinerary: string[];
    costIncludes: string[];
    costExcludes: string[];
    overviewFacts: { label: string; value: string }[];
    faqs: { question: string; answer: string }[];
    gallery: string[];
  };
  vendor: { id: string; businessName: string; logoUrl: string | null; country: string | null } | null;
  options: { id: string; name: string; priceCents: number; currency: string; maxPax: number }[];
  availability: { optionId: string; date: string; remaining: number; priceCents: number | null }[];
  reviews: { id: string; rating: number; title: string | null; body: string | null; authorName: string; createdAt: string }[];
};

export type Hotel = {
  id: string;
  slug: string;
  name: string;
  destination: string;
  starRating: number | null;
  description: string | null;
  address: string | null;
  amenities: string | null;
  pricePerNightCents: number;
  currency: string;
  coverImageUrl: string | null;
};

export type Vehicle = {
  id: string;
  slug: string | null;
  title: string;
  vehicleTypeLabel: string;
  tripType: "transfer" | "day_tour" | "tour_package";
  fromLocation: string | null;
  toLocation: string | null;
  distanceLabel: string | null;
  description: string | null;
  priceCents: number;
  priceUnit: "vehicle" | "person";
  isFromPrice: boolean;
  coverImageUrl: string | null;
};

export type Guide = {
  id: string;
  slug: string | null;
  name: string;
  type: "guide" | "porter" | "guide_porter";
  category: string;
  gender: string;
  bio: string;
  languages: string;
  expertise: string;
  yearsExperience: number | null;
  photoUrl: string | null;
};

export type BookingSummary = {
  id: string;
  voucherCode: string;
  travelDate: string;
  pax: number;
  totalCents: number;
  currency: string;
  status: string;
  createdAt: string;
  packageTitle: string;
  packageSlug?: string;
  customerName?: string;
  customerEmail?: string;
};

export type Me = {
  user: { id: string; name: string; email: string; role: "customer" | "vendor" | "admin" };
  vendor: { id: string; businessName: string; status: string } | null;
};
