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
