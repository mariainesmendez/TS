import { redirect } from "react-router";
import { getAuth } from "./auth.server";

export async function getSession(request: Request) {
  return getAuth().api.getSession({ headers: request.headers });
}

export async function requireUser(request: Request) {
  const session = await getSession(request);
  if (!session?.user) {
    throw new Response("Unauthorized", { status: 401 });
  }
  return session.user;
}

/** For page loaders: bounce anonymous visitors to /login instead of a 401 error page. */
export async function requireUserOrRedirect(request: Request) {
  const session = await getSession(request);
  if (!session?.user) {
    const next = new URL(request.url).pathname;
    throw redirect(`/login?next=${encodeURIComponent(next)}`);
  }
  return session.user;
}
