import { Hono } from "hono";
import { getDb } from "../../app/db/client";
import { packages, vendors } from "../../app/db/schema";
import { getAuth } from "../../app/lib/auth.server";
import { eq, and, desc } from "drizzle-orm";

export const api = new Hono<{ Bindings: Env }>().basePath("/api");

api.get("/health", (c) => c.json({ ok: true }));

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

const UPLOAD_FOLDERS = new Set(["guides", "pages", "packages"]);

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
  if (!file.type.startsWith("image/")) {
    return c.json({ error: "invalid_type" }, 400);
  }
  if (file.size > 5 * 1024 * 1024) {
    return c.json({ error: "too_large" }, 400);
  }

  const requestedFolder = String(form.get("folder") ?? "misc");
  const folder = UPLOAD_FOLDERS.has(requestedFolder) ? requestedFolder : "misc";

  const ext = file.type.split("/")[1]?.replace("jpeg", "jpg") || "jpg";
  const key = `${folder}/${crypto.randomUUID()}.${ext}`;
  await uploads.put(key, await file.arrayBuffer(), {
    httpMetadata: { contentType: file.type },
  });

  return c.json({ key });
});

api.get("/packages/:slug", async (c) => {
  const db = getDb();
  const row = await db.query.packages.findFirst({
    where: (p, { eq }) => eq(p.slug, c.req.param("slug")),
  });

  if (!row) return c.json({ error: "not_found" }, 404);

  const vendor = await db.query.vendors.findFirst({
    where: (v, { eq }) => eq(v.id, row.vendorId),
  });

  return c.json({ package: row, vendor });
});
