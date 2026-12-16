/**
 * JSON API for the Tripshor mobile apps (Expo, in ../../mobile), mounted at
 * /api/v1. Reuses the same app/lib/*.server.ts helpers the web routes use so
 * the two can't drift. Auth: the app signs in through Better Auth
 * (/api/auth/sign-in/email), keeps the token from the `set-auth-token`
 * response header, and sends it back as `Authorization: Bearer <token>` —
 * the bearer() plugin in app/lib/auth.server.ts turns that into a session.
 */
import { Hono, type Context } from "hono";
import { and, desc, eq, or, sql } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "../../app/db/client";
import { bookings, packages, packageOptions, availability, vendors } from "../../app/db/schema";
import { getAuth } from "../../app/lib/auth.server";
import { getPackageBySlug, listPackages, syncStandardPackageOption } from "../../app/lib/packages.server";
import { r2PublicUrl, withCoverImageUrl } from "../../app/lib/images.server";
import { listReviewsForPackage } from "../../app/lib/reviews.server";
import {
  listWishlistedPackageIds,
  listWishlistPackages,
  toggleWishlist,
} from "../../app/lib/wishlist.server";
import { listUserBookings } from "../../app/lib/account.server";
import {
  createHotelInquiry,
  getPublishedHotelBySlug,
  listPublishedHotels,
} from "../../app/lib/hotels.server";
import {
  createVehicleInquiry,
  getPublishedVehicleBySlug,
  listPublishedVehicles,
} from "../../app/lib/transport.server";
import {
  createGuideInquiry,
  getApprovedGuideBySlug,
  listApprovedGuidesByCategory,
} from "../../app/lib/guides.server";
import {
  createVendorApplication,
  createVendorPackage,
  getVendorByUserId,
  getVendorPackage,
  getVendorStats,
  listVendorBookings,
  listVendorPackages,
  slugify,
  updateVendorPackage,
} from "../../app/lib/vendor.server";
import { sendInquiryNotification } from "../../app/lib/email.server";
import { CATEGORIES, SUBCATEGORIES } from "../../app/lib/constants";

type SessionUser = { id: string; name: string; email: string; role?: string };
type Vars = { user: SessionUser | null };
type AppEnv = { Bindings: Env; Variables: Vars };
type Ctx = Context<AppEnv>;

export const mobile = new Hono<AppEnv>();

// Resolve the session once per request (cookie or bearer token). Public
// endpoints still use it to mark wishlisted packages.
mobile.use("*", async (c, next) => {
  const session = await getAuth().api.getSession({ headers: c.req.raw.headers });
  c.set("user", (session?.user as SessionUser | undefined) ?? null);
  await next();
});

function requireUser(c: Ctx) {
  const user = c.get("user");
  if (!user) throw new HttpError(401, "unauthorized");
  return user;
}

async function requireVendor(c: Ctx) {
  const user = requireUser(c);
  const vendor = await getVendorByUserId(user.id);
  if (!vendor) throw new HttpError(403, "not_a_vendor");
  return { user, vendor };
}

class HttpError extends Error {
  constructor(
    public status: 400 | 401 | 403 | 404 | 409,
    public code: string,
    public detail?: unknown,
  ) {
    super(code);
  }
}

mobile.onError((err, c) => {
  if (err instanceof HttpError) {
    return c.json({ error: err.code, detail: err.detail }, err.status);
  }
  console.error("mobile api error", err);
  return c.json({ error: "server_error" }, 500);
});

async function parseBody<T extends z.ZodType>(c: Context, schema: T): Promise<z.infer<T>> {
  const json = await c.req.json().catch(() => null);
  const parsed = schema.safeParse(json);
  if (!parsed.success) throw new HttpError(400, "invalid_input", z.flattenError(parsed.error).fieldErrors);
  return parsed.data;
}

/** The card-sized fields of a package — keeps list responses small. */
function packageCard<T extends typeof packages.$inferSelect>(p: T, wishlisted: Set<string>) {
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    summary: p.summary,
    destination: p.destination,
    category: p.category,
    subcategory: p.subcategory,
    duration: p.duration,
    basePriceCents: p.basePriceCents,
    currency: p.currency,
    ratingAvg: p.ratingAvg / 100,
    ratingCount: p.ratingCount,
    coverImageUrl: r2PublicUrl(p.coverImageKey),
    wishlisted: wishlisted.has(p.id),
  };
}

async function wishlistFor(c: Ctx) {
  const user = c.get("user");
  return user ? listWishlistedPackageIds(user.id) : new Set<string>();
}

function parseJsonArray<T>(json: string | null): T[] {
  if (!json) return [];
  try {
    const v = JSON.parse(json);
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

function splitLines(text: string | null) {
  return (text ?? "").split("\n").map((l) => l.trim()).filter(Boolean);
}

// ---------------------------------------------------------------- catalog

mobile.get("/meta", (c) =>
  c.json({
    categories: CATEGORIES.map(({ value, label, icon }) => ({ value, label, icon })),
    subcategories: SUBCATEGORIES,
  }),
);

mobile.get("/home", async (c) => {
  const wishlisted = await wishlistFor(c);
  const [trekking, tours] = await Promise.all([
    listPackages({ category: "trekking" }),
    listPackages({ category: "tours" }),
  ]);
  return c.json({
    categories: CATEGORIES.map(({ value, label, icon }) => ({ value, label, icon })),
    sections: [
      { title: "Popular treks", category: "trekking", packages: trekking.slice(0, 10).map((p) => packageCard(p, wishlisted)) },
      { title: "Day tours", category: "tours", packages: tours.slice(0, 10).map((p) => packageCard(p, wishlisted)) },
    ],
  });
});

mobile.get("/packages", async (c) => {
  const category = c.req.query("category") || undefined;
  const subcategory = c.req.query("subcategory") || undefined;
  const q = (c.req.query("q") ?? "").trim().slice(0, 80);
  const page = Math.max(0, Math.min(50, Number(c.req.query("page") ?? 0) || 0));
  const PAGE_SIZE = 20;

  const conditions = [eq(packages.status, "published")];
  if (category) conditions.push(eq(packages.category, category));
  if (subcategory) conditions.push(eq(packages.subcategory, subcategory));
  if (q) {
    // Escape LIKE wildcards so a typed % or _ matches literally.
    const term = `%${q.toLowerCase().replace(/[\\%_]/g, (m) => `\\${m}`)}%`;
    conditions.push(
      or(
        sql`lower(${packages.title}) like ${term} escape '\\'`,
        sql`lower(coalesce(${packages.subcategory}, '')) like ${term} escape '\\'`,
      )!,
    );
  }

  const [wishlisted, rows] = await Promise.all([
    wishlistFor(c),
    getDb()
      .select()
      .from(packages)
      .where(and(...conditions))
      .orderBy(desc(packages.createdAt))
      .limit(PAGE_SIZE + 1)
      .offset(page * PAGE_SIZE),
  ]);
  return c.json({
    packages: rows.slice(0, PAGE_SIZE).map((p) => packageCard(p, wishlisted)),
    nextPage: rows.length > PAGE_SIZE ? page + 1 : null,
  });
});

mobile.get("/packages/:slug", async (c) => {
  const result = await getPackageBySlug(c.req.param("slug"));
  if (!result || result.package.status !== "published") throw new HttpError(404, "not_found");
  const { package: p, vendor, options, gallery } = result;
  const wishlisted = await wishlistFor(c);
  const reviews = await listReviewsForPackage(p.id);
  const today = new Date().toISOString().slice(0, 10);

  return c.json({
    package: {
      ...packageCard(p, wishlisted),
      description: p.description,
      highlights: splitLines(p.highlights),
      itinerary: splitLines(p.itinerary),
      costIncludes: splitLines(p.costIncludes),
      costExcludes: splitLines(p.costExcludes),
      overviewFacts: parseJsonArray<{ label: string; value: string }>(p.overviewFacts),
      faqs: parseJsonArray<{ question: string; answer: string }>(p.faqs),
      gallery: gallery.map((g) => r2PublicUrl(g.objectKey)).filter(Boolean),
    },
    vendor: vendor ? { id: vendor.id, businessName: vendor.businessName, logoUrl: r2PublicUrl(vendor.logoKey), country: vendor.country } : null,
    options: options.map((o) => ({ id: o.id, name: o.name, priceCents: o.priceCents, currency: o.currency, maxPax: o.maxPax })),
    // Only future dates — the app uses these to show sold-out days and
    // seasonal prices; a date with no row is open at the option's base price.
    availability: result.availability
      .filter((a) => a.date >= today)
      .map((a) => ({ optionId: a.packageOptionId, date: a.date, remaining: Math.max(0, a.capacity - a.booked), priceCents: a.priceOverrideCents })),
    reviews: reviews.slice(0, 20),
  });
});

mobile.get("/hotels", async (c) => {
  const rows = await listPublishedHotels(c.req.query("destination") || undefined);
  return c.json({ hotels: withCoverImageUrl(rows) });
});

mobile.get("/hotels/:slug", async (c) => {
  const hotel = await getPublishedHotelBySlug(c.req.param("slug"));
  if (!hotel) throw new HttpError(404, "not_found");
  return c.json({ hotel: { ...hotel, coverImageUrl: r2PublicUrl(hotel.coverImageKey) } });
});

const TRIP_TYPES = ["transfer", "day_tour", "tour_package"] as const;

mobile.get("/transport", async (c) => {
  const t = c.req.query("tripType");
  const tripType = TRIP_TYPES.find((x) => x === t);
  const rows = await listPublishedVehicles(tripType);
  return c.json({ vehicles: withCoverImageUrl(rows) });
});

mobile.get("/transport/:slug", async (c) => {
  const vehicle = await getPublishedVehicleBySlug(c.req.param("slug"));
  if (!vehicle) throw new HttpError(404, "not_found");
  return c.json({ vehicle: { ...vehicle, coverImageUrl: r2PublicUrl(vehicle.coverImageKey) } });
});

const GUIDE_CATEGORIES = ["tour_guide", "trekking_guide", "climbing_guide"] as const;

function publicGuide(g: Awaited<ReturnType<typeof getApprovedGuideBySlug>> & {}) {
  // contact details stay private — customers reach guides through inquiries
  const { contactEmail: _e, contactPhone: _p, photoKey, ...rest } = g;
  return { ...rest, photoUrl: r2PublicUrl(photoKey) };
}

mobile.get("/guides", async (c) => {
  const category = GUIDE_CATEGORIES.find((x) => x === c.req.query("category")) ?? "trekking_guide";
  const rows = await listApprovedGuidesByCategory(category);
  return c.json({ guides: rows.map(publicGuide) });
});

mobile.get("/guides/:slug", async (c) => {
  const guide = await getApprovedGuideBySlug(c.req.param("slug"));
  if (!guide) throw new HttpError(404, "not_found");
  return c.json({ guide: publicGuide(guide) });
});

// ---------------------------------------------------------------- inquiries

const contact = {
  name: z.string().trim().min(1).max(120),
  email: z.email().max(200),
  phone: z.string().trim().max(40).optional(),
  message: z.string().trim().max(4000).optional(),
};
const ymd = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

mobile.post("/packages/:slug/inquiry", async (c) => {
  const result = await getPackageBySlug(c.req.param("slug"));
  if (!result || result.package.status !== "published") throw new HttpError(404, "not_found");
  const body = await parseBody(c, z.object({ ...contact, travelDate: ymd.optional(), pax: z.number().int().min(1).max(100).optional() }));
  // Same as the web "Ask for price" form: email-only, nothing stored.
  await notify(`Pricing inquiry (app) — ${result.package.title}`, { Package: result.package.title, Name: body.name, Email: body.email, Phone: body.phone, Date: body.travelDate, Pax: body.pax, Message: body.message });
  return c.json({ ok: true });
});

mobile.post("/hotels/:slug/inquiry", async (c) => {
  const hotel = await getPublishedHotelBySlug(c.req.param("slug"));
  if (!hotel) throw new HttpError(404, "not_found");
  const body = await parseBody(c, z.object({ ...contact, checkIn: ymd.optional(), checkOut: ymd.optional(), guests: z.number().int().min(1).max(50).optional() }));
  await createHotelInquiry({
    hotelId: hotel.id,
    customerName: body.name,
    customerEmail: body.email,
    customerPhone: body.phone,
    checkIn: body.checkIn,
    checkOut: body.checkOut,
    guests: body.guests,
    message: body.message,
  });
  await notify(`Hotel inquiry (app) — ${hotel.name}`, { Hotel: hotel.name, Name: body.name, Email: body.email, Phone: body.phone, "Check-in": body.checkIn, "Check-out": body.checkOut, Guests: body.guests, Message: body.message });
  return c.json({ ok: true });
});

mobile.post("/transport/:slug/inquiry", async (c) => {
  const vehicle = await getPublishedVehicleBySlug(c.req.param("slug"));
  if (!vehicle) throw new HttpError(404, "not_found");
  const body = await parseBody(c, z.object({ ...contact, travelDate: ymd.optional(), pax: z.number().int().min(1).max(100).optional() }));
  await createVehicleInquiry({
    vehicleId: vehicle.id,
    customerName: body.name,
    customerEmail: body.email,
    customerPhone: body.phone,
    travelDate: body.travelDate,
    pax: body.pax,
    message: body.message,
  });
  await notify(`Transport inquiry (app) — ${vehicle.title}`, { Vehicle: vehicle.title, Name: body.name, Email: body.email, Phone: body.phone, Date: body.travelDate, Pax: body.pax, Message: body.message });
  return c.json({ ok: true });
});

mobile.post("/guides/:slug/inquiry", async (c) => {
  const guide = await getApprovedGuideBySlug(c.req.param("slug"));
  if (!guide) throw new HttpError(404, "not_found");
  const body = await parseBody(c, z.object({ ...contact, message: z.string().trim().min(1).max(4000), tripDate: ymd.optional() }));
  await createGuideInquiry({
    guideId: guide.id,
    customerName: body.name,
    customerEmail: body.email,
    customerPhone: body.phone,
    tripDate: body.tripDate,
    message: body.message,
  });
  await notify(`Guide inquiry (app) — ${guide.name}`, { Guide: guide.name, Name: body.name, Email: body.email, Phone: body.phone, Date: body.tripDate, Message: body.message });
  return c.json({ ok: true });
});

async function notify(subject: string, fields: Record<string, string | number | null | undefined>) {
  try {
    await sendInquiryNotification({ subject, fields });
  } catch (err) {
    console.error("notification email failed", err);
  }
}

// ---------------------------------------------------------------- account

mobile.get("/me", async (c) => {
  const user = requireUser(c);
  const vendor = await getVendorByUserId(user.id);
  return c.json({
    user: { id: user.id, name: user.name, email: user.email, role: user.role ?? "customer" },
    vendor: vendor ? { id: vendor.id, businessName: vendor.businessName, status: vendor.status } : null,
  });
});

mobile.get("/me/wishlist", async (c) => {
  const user = requireUser(c);
  const rows = await listWishlistPackages(user.id);
  const all = new Set(rows.map((r) => r.id));
  return c.json({ packages: rows.map((p) => packageCard(p, all)) });
});

mobile.post("/me/wishlist/:packageId", async (c) => {
  const user = requireUser(c);
  const pkg = await getDb().query.packages.findFirst({
    where: and(eq(packages.id, c.req.param("packageId")), eq(packages.status, "published")),
    columns: { id: true },
  });
  if (!pkg) throw new HttpError(404, "not_found");
  return c.json(await toggleWishlist(user.id, pkg.id));
});

mobile.get("/me/bookings", async (c) => {
  const user = requireUser(c);
  return c.json({ bookings: await listUserBookings(user.id) });
});

// ---------------------------------------------------------------- bookings

mobile.post("/bookings", async (c) => {
  const user = requireUser(c);
  const body = await parseBody(
    c,
    z.object({
      packageSlug: z.string().min(1),
      optionId: z.string().min(1),
      travelDate: ymd,
      pax: z.number().int().min(1).max(50),
      customerName: z.string().trim().min(1).max(120),
      customerEmail: z.email().max(200),
      customerPhone: z.string().trim().max(40).optional(),
      notes: z.string().trim().max(2000).optional(),
    }),
  );

  const today = new Date().toISOString().slice(0, 10);
  if (body.travelDate < today) throw new HttpError(400, "date_in_past");

  const result = await getPackageBySlug(body.packageSlug);
  if (!result || result.package.status !== "published") throw new HttpError(404, "not_found");
  const option = result.options.find((o) => o.id === body.optionId);
  if (!option) throw new HttpError(400, "invalid_option");
  if (body.pax > option.maxPax) throw new HttpError(400, "too_many_travellers", { maxPax: option.maxPax });

  // Respect a capacity row for that date if the vendor set one.
  const db = getDb();
  const slot = await db.query.availability.findFirst({
    where: and(eq(availability.packageOptionId, option.id), eq(availability.date, body.travelDate)),
  });
  if (slot && slot.capacity - slot.booked < body.pax) {
    throw new HttpError(409, "sold_out", { remaining: Math.max(0, slot.capacity - slot.booked) });
  }
  const unitCents = slot?.priceOverrideCents ?? option.priceCents;
  const totalCents = unitCents * body.pax;

  const id = crypto.randomUUID();
  const voucherCode = `TS-${crypto.randomUUID().replace(/-/g, "").toUpperCase()}`;
  const now = new Date();
  await db.insert(bookings).values({
    id,
    voucherCode,
    userId: user.id,
    packageId: result.package.id,
    packageOptionId: option.id,
    travelDate: body.travelDate,
    pax: body.pax,
    totalCents,
    currency: option.currency,
    status: "pending",
    customerName: body.customerName,
    customerEmail: body.customerEmail,
    customerPhone: body.customerPhone,
    notes: body.notes,
    createdAt: now,
    updatedAt: now,
  });

  await notify(`New package booking (app) — ${result.package.title}`, {
    Package: result.package.title,
    Option: option.name,
    Name: body.customerName,
    Email: body.customerEmail,
    Phone: body.customerPhone,
    "Travel date": body.travelDate,
    Pax: body.pax,
    Total: `${option.currency} ${totalCents / 100}`,
    Voucher: voucherCode,
  });

  return c.json({ voucherCode, totalCents, currency: option.currency, status: "pending" }, 201);
});

mobile.get("/bookings/:voucherCode", async (c) => {
  const user = requireUser(c);
  const db = getDb();
  const booking = await db.query.bookings.findFirst({
    where: eq(bookings.voucherCode, c.req.param("voucherCode")),
  });
  if (!booking) throw new HttpError(404, "not_found");

  const pkg = await db.query.packages.findFirst({ where: eq(packages.id, booking.packageId) });
  const vendor = pkg ? await getVendorByUserId(user.id) : undefined;
  // The traveller, the package's vendor, or an admin may view it.
  const allowed = booking.userId === user.id || user.role === "admin" || (vendor && pkg && vendor.id === pkg.vendorId);
  if (!allowed) throw new HttpError(404, "not_found");

  const option = await db.query.packageOptions.findFirst({ where: eq(packageOptions.id, booking.packageOptionId) });
  return c.json({
    booking,
    package: pkg ? { slug: pkg.slug, title: pkg.title, coverImageUrl: r2PublicUrl(pkg.coverImageKey), duration: pkg.duration } : null,
    optionName: option?.name ?? null,
  });
});

// ---------------------------------------------------------------- vendor

mobile.post("/vendor/apply", async (c) => {
  const user = requireUser(c);
  if (await getVendorByUserId(user.id)) throw new HttpError(409, "already_vendor");
  const body = await parseBody(
    c,
    z.object({
      businessName: z.string().trim().min(2).max(120),
      contactEmail: z.email().max(200),
      contactPhone: z.string().trim().max(40).optional(),
      country: z.string().trim().max(60).optional(),
      description: z.string().trim().max(2000).optional(),
    }),
  );
  const base = slugify(body.businessName) || "vendor";
  let slug = base;
  for (let i = 2; await getDb().query.vendors.findFirst({ where: eq(vendors.slug, slug), columns: { id: true } }); i++) {
    slug = `${base}-${i}`;
  }
  await createVendorApplication({ userId: user.id, slug, ...body });
  return c.json({ ok: true }, 201);
});

mobile.get("/vendor/dashboard", async (c) => {
  const { vendor } = await requireVendor(c);
  const [stats, recent] = await Promise.all([getVendorStats(vendor.id), listVendorBookings(vendor.id)]);
  return c.json({
    vendor: { id: vendor.id, businessName: vendor.businessName, status: vendor.status },
    stats,
    recentBookings: recent.slice(0, 5),
  });
});

mobile.get("/vendor/bookings", async (c) => {
  const { vendor } = await requireVendor(c);
  return c.json({ bookings: await listVendorBookings(vendor.id) });
});

const BOOKING_TRANSITIONS: Record<string, string[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["completed", "cancelled"],
};

mobile.patch("/vendor/bookings/:id", async (c) => {
  const { vendor } = await requireVendor(c);
  const { status } = await parseBody(c, z.object({ status: z.enum(["confirmed", "cancelled", "completed"]) }));
  const db = getDb();
  const [row] = await db
    .select({ id: bookings.id, status: bookings.status, vendorId: packages.vendorId })
    .from(bookings)
    .innerJoin(packages, eq(packages.id, bookings.packageId))
    .where(eq(bookings.id, c.req.param("id")));
  if (!row || row.vendorId !== vendor.id) throw new HttpError(404, "not_found");
  if (!BOOKING_TRANSITIONS[row.status]?.includes(status)) {
    throw new HttpError(409, "invalid_transition", { from: row.status, to: status });
  }
  await db.update(bookings).set({ status, updatedAt: new Date() }).where(eq(bookings.id, row.id));
  return c.json({ ok: true, status });
});

mobile.get("/vendor/packages", async (c) => {
  const { vendor } = await requireVendor(c);
  const rows = await listVendorPackages(vendor.id);
  return c.json({
    packages: rows.map((p) => ({ ...packageCard(p, new Set()), status: p.status, updatedAt: p.updatedAt })),
  });
});

mobile.get("/vendor/packages/:id", async (c) => {
  const { vendor } = await requireVendor(c);
  const result = await getVendorPackage(vendor.id, c.req.param("id"));
  if (!result) throw new HttpError(404, "not_found");
  return c.json({ package: { ...result.package, coverImageUrl: r2PublicUrl(result.package.coverImageKey) }, options: result.options });
});

const vendorPackageFields = {
  title: z.string().trim().min(3).max(200),
  summary: z.string().trim().max(500).optional(),
  description: z.string().trim().max(20000).optional(),
  category: z.enum(CATEGORIES.map((c) => c.value) as [string, ...string[]]),
  subcategory: z.string().trim().max(80).optional(),
  basePriceCents: z.number().int().min(0).max(100_000_000),
  duration: z.string().trim().max(60).optional(),
  highlights: z.string().max(10000).optional(),
  itinerary: z.string().max(20000).optional(),
  costIncludes: z.string().max(10000).optional(),
  costExcludes: z.string().max(10000).optional(),
  coverImageKey: z.string().regex(/^packages\/[\w-]+\.(png|jpg|webp|gif)$/).optional(),
};

mobile.post("/vendor/packages", async (c) => {
  const { vendor } = await requireVendor(c);
  const body = await parseBody(c, z.object(vendorPackageFields));
  const base = slugify(body.title) || "package";
  let slug = base;
  for (let i = 2; await getDb().query.packages.findFirst({ where: eq(packages.slug, slug), columns: { id: true } }); i++) {
    slug = `${base}-${i}`;
  }
  const id = await createVendorPackage({ vendorId: vendor.id, slug, destination: "Nepal", ...body });
  return c.json({ id, slug, status: "draft" }, 201);
});

mobile.patch("/vendor/packages/:id", async (c) => {
  const { vendor } = await requireVendor(c);
  const existing = await getVendorPackage(vendor.id, c.req.param("id"));
  if (!existing) throw new HttpError(404, "not_found");
  const body = await parseBody(
    c,
    z.object({ ...vendorPackageFields, status: z.enum(["draft", "published", "archived"]) }).partial(),
  );
  // Only approved vendors can put a package live — same rule as the web
  // vendor area, which never lets a pending vendor publish.
  if (body.status === "published" && vendor.status !== "approved") {
    throw new HttpError(403, "vendor_not_approved");
  }
  await updateVendorPackage(vendor.id, existing.package.id, body);
  if (body.basePriceCents !== undefined) {
    await syncStandardPackageOption(existing.package.id, body.basePriceCents, existing.package.currency);
  }
  return c.json({ ok: true });
});
