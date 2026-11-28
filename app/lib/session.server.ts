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
