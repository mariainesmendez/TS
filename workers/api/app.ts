import { Hono } from "hono";
import { getDb } from "../../app/db/client";
import { packages, vendors } from "../../app/db/schema";
import { getAuth } from "../../app/lib/auth.server";
import { eq, and, desc } from "drizzle-orm";
import { cors } from "hono/cors";
import { env } from "cloudflare:workers";
import { mobile } from "./mobile";

export const api = new Hono<{ Bindings: Env }>().basePath("/api");

api.get("/health", (c) => c.json({ ok: true }));

// Native apps don't use CORS. This only lets the Expo *web* preview
// (localhost:8081) talk to a local `npm run dev`; it's inert in production,
// where BASE_URL is https://tripshor.com.
api.use("*", async (c, next) => {
  if (!env.BASE_URL?.startsWith("http://localhost")) return next();
  return cors({
    origin: "http://localhost:8081",
    exposeHeaders: ["set-auth-token"],
    allowHeaders: ["authorization", "content-type"],
    allowMethods: ["GET", "POST", "PATCH", "OPTIONS"],
  })(c, next);
});

// JSON API for the iOS/Android apps — see workers/api/mobile.ts.
api.route("/v1", mobile);

api.on(["GET", "POST"], "/auth/*", (c) => getAuth().handler(c.req.raw));

api.get("/packages", async (c) => {
  const db = getDb();
  const destination = c.req.query("destination");
  const category = c.req.query("category");

  const conditions = [eq(packages.status, "published")];
  if (destination) conditions.push(eq(packages.destination, destination));
  if (category) conditions.push(eq(packages.category, category));

  const rows = await db
    .select()
    .from(packages)
    .where(and(...conditions))
    .orderBy(desc(packages.createdAt))
    .limit(24);

  return c.json({ packages: rows });
});

// "guides" stays open with no session required — the public guide/porter
// application form (app/routes/guides.apply.tsx) uploads a photo before the
// applicant has an account. Every other folder is admin-authored content, so
// it requires an admin session; otherwise anyone could use this endpoint as
// free, unmetered file storage against tripshor's R2 bucket and bill.
const PUBLIC_UPLOAD_FOLDERS = new Set(["guides"]);
// Vendors manage their own packages' photos, so "packages" accepts the
// vendor role too (in addition to admin); every other folder here is
// admin-authored content.
const VENDOR_UPLOAD_FOLDERS = new Set(["packages"]);
const ADMIN_UPLOAD_FOLDERS = new Set(["pages", "packages", "journal", "hotels", "vehicles"]);

// Raster types only — image/svg+xml is deliberately excluded. An SVG can
// carry a <script>, and browsers execute it when the file is opened as a
// top-level document (e.g. the raw R2 URL shared or linked directly), which
// would be a stored-XSS vector scoped to the uploads origin.
const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
};

api.post("/upload/image", async (c) => {
  const uploads = (c.env as Env & { UPLOADS?: R2Bucket }).UPLOADS;
  if (!uploads) {
    return c.json({ error: "uploads_not_configured" }, 503);
  }

  const form = await c.req.formData();
  const file = form.get("photo");
  if (!(file instanceof File)) {
    return c.json({ error: "missing_file" }, 400);
  }
  const ext = ALLOWED_IMAGE_TYPES[file.type];
  if (!ext) {
    return c.json({ error: "invalid_type" }, 400);
  }
  if (file.size > 5 * 1024 * 1024) {
    return c.json({ error: "too_large" }, 400);
  }

  const requestedFolder = String(form.get("folder") ?? "misc");
  const folder = PUBLIC_UPLOAD_FOLDERS.has(requestedFolder)
    ? requestedFolder
    : ADMIN_UPLOAD_FOLDERS.has(requestedFolder)
      ? requestedFolder
      : "misc";

  if (!PUBLIC_UPLOAD_FOLDERS.has(folder)) {
    const session = await getAuth().api.getSession({ headers: c.req.raw.headers });
    const role = (session?.user as { role?: string } | undefined)?.role;
    const allowed = role === "admin" || (VENDOR_UPLOAD_FOLDERS.has(folder) && role === "vendor");
    if (!allowed) {
      return c.json({ error: "unauthorized" }, 401);
    }
  }

  const key = `${folder}/${crypto.randomUUID()}.${ext}`;
  await uploads.put(key, await file.arrayBuffer(), {
    httpMetadata: { contentType: file.type },
  });

  return c.json({ key });
});

api.get("/packages/:slug", async (c) => {
  const db = getDb();
  // Public endpoint: only published packages (drafts stay private), and only
  // the vendor's public profile fields — never contact details, owner user
  // id, or commission rate.
  const row = await db.query.packages.findFirst({
    where: (p, { eq, and }) => and(eq(p.slug, c.req.param("slug")), eq(p.status, "published")),
  });

  if (!row) return c.json({ error: "not_found" }, 404);

  const vendor = await db.query.vendors.findFirst({
    where: (v, { eq }) => eq(v.id, row.vendorId),
    columns: {
      id: true,
      businessName: true,
      slug: true,
      description: true,
      logoKey: true,
      country: true,
    },
  });

  return c.json({ package: row, vendor });
});
