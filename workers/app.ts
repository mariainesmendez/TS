import { createRequestHandler } from "react-router";
import { api } from "./api/app";

const requestHandler = createRequestHandler(
  () => import("virtual:react-router/server-build"),
  import.meta.env.MODE,
);

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.hostname === "tripshor.tripshor.workers.dev") {
      url.hostname = "tripshor.com";
      return Response.redirect(url.toString(), 301);
    }

    // Canonicalize to https://tripshor.com — drop www, upgrade http.
    // Scoped to the real domain only, so local dev (always http://localhost)
    // isn't caught in a redirect loop.
    if (
      url.hostname === "www.tripshor.com" ||
      (url.hostname === "tripshor.com" && url.protocol === "http:")
    ) {
      url.hostname = "tripshor.com";
      url.protocol = "https:";
      return Response.redirect(url.toString(), 301);
    }

    if (url.pathname.startsWith("/api/")) {
      return api.fetch(request, env, ctx);
    }
    return requestHandler(request);
  },
} satisfies ExportedHandler<Env>;
