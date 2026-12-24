import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getSessionCookie } from "better-auth/cookies";
import { auth } from "./auth";
import { ensureConnected } from "./db";
import { ROLES, dashboardPaths } from "./roles";

const toSessionUser = (user) => ({
  id: String(user.id),
  name: user.name,
  email: user.email,
  image: user.image || null,
  role: ROLES.includes(user.role) ? user.role : "buyer",
  isBlocked: Boolean(user.isBlocked),
});

// Retries briefly; a serverless instance can resume with a closed database connection
const withRetry = async (label, task, attempts = 2) => {
  for (let attempt = 1; ; attempt++) {
    try {
      await ensureConnected();
      return await task();
    } catch (error) {
      console.error(`[auth] ${label} failed (${attempt}/${attempts}):`, error?.message || error);
      if (attempt >= attempts) throw error;
      await new Promise((resolve) => setTimeout(resolve, 150 * attempt));
    }
  }
};

// cache() shares one lookup between the layout and the page of the same request
export const getSessionUser = cache(async () => {
  try {
    const requestHeaders = await headers();
    // Guests have no session cookie, so their pages never wait for the database
    if (!getSessionCookie(requestHeaders)) return null;
    const session = await withRetry("getSession", () => auth.api.getSession({ headers: requestHeaders }));
    return session ? toSessionUser(session.user) : null;
  } catch {
    return null;
  }
});

// Expired or missing sessions go to login and come back to the same page afterwards
export const requireUser = async (currentPath) => {
  const user = await getSessionUser();
  if (!user) redirect(`/login?redirect=${encodeURIComponent(currentPath)}`);
  return user;
};

export const requireRole = async (role, currentPath) => {
  const user = await requireUser(currentPath);
  if (user.role !== role) redirect(`/unauthorized?need=${role}`);
  return user;
};

export const getServerToken = async () => {
  const requestHeaders = await headers();
  if (!getSessionCookie(requestHeaders)) return null;
  const result = await withRetry("getToken", () => auth.api.getToken({ headers: requestHeaders }));
  return result?.token || null;
};

export { dashboardPaths };
