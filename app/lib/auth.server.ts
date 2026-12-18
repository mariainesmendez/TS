import { env } from "cloudflare:workers";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { bearer } from "better-auth/plugins";
import { getDb } from "~/db/client";
import * as schema from "~/db/schema";

function buildAuth() {
  return betterAuth({
    database: drizzleAdapter(getDb(), {
      provider: "sqlite",
      schema,
      transaction: false, // D1 doesn't support interactive transactions
    }),
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BASE_URL,
    basePath: "/api/auth",
    // Only registered once both secrets are set (wrangler secret put in prod,
    // .dev.vars locally) — omitted entirely rather than passed empty, so a
    // site without Google creds configured yet doesn't advertise a broken button.
    socialProviders:
      env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
        ? {
            google: {
              clientId: env.GOOGLE_CLIENT_ID,
              clientSecret: env.GOOGLE_CLIENT_SECRET,
            },
          }
        : undefined,
    // The mobile apps (mobile/) can't rely on browser cookies: bearer() returns
    // the session token in a `set-auth-token` header on sign-in and accepts it
    // back as `Authorization: Bearer <token>`.
    plugins: [bearer()],
    // Native apps have no web origin, so they send `Origin: tripshor://` (their
    // URL scheme) on sign-in/sign-up. A browser can never send that origin on
    // a cross-site request, so this doesn't loosen CSRF protection for the site.
    // In local dev only, also trust the Expo web preview (localhost:8081) so
    // the app can be exercised in a browser; BASE_URL is localhost only in
    // .dev.vars, never in the deployed Worker.
    trustedOrigins: env.BASE_URL?.startsWith("http://localhost")
      ? ["tripshor://", "http://localhost:8081"]
      : ["tripshor://"],
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: false,
    },
    user: {
      additionalFields: {
        role: {
          type: "string",
          required: false,
          defaultValue: "customer",
          input: false, // never trust a client-supplied role on signup
        },
      },
    },
    advanced: {
      database: {
        generateId: () => crypto.randomUUID(),
      },
    },
    // Better Auth's "enabled by default in production" check reads
    // `process.env.NODE_ENV`, which Workers (workerd) never sets — so the
    // auto-detection silently resolves to "off" here, in dev AND in the
    // deployed Worker. Force it on explicitly so login/signup/password
    // endpoints actually get brute-force rate limiting.
    rateLimit: {
      enabled: true,
    },
  });
}

let _auth: ReturnType<typeof buildAuth> | undefined;

// Lazy singleton: built on first use (inside a request), not at module load,
// so `env` (from cloudflare:workers) is populated. Mirrors app/db/client.ts.
export function getAuth() {
  if (!_auth) {
    _auth = buildAuth();
  }
  return _auth;
}
