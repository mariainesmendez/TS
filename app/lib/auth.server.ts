import { env } from "cloudflare:workers";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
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
