import { SignJWT } from "jose";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ROUTES, type UserRole } from "@/constants/domain";
import { clientEnv } from "@/lib/env";
import { ensureMongoConnection } from "@/lib/mongodb";
import { serverEnv } from "@/lib/server-env";
import { auth } from "./auth";

export type AppSession = typeof auth.$Infer.Session;

const jwtSecretKey = new TextEncoder().encode(serverEnv.JWT_SECRET);

/**
 * Re-throws Next.js internal redirect errors when caught inside Server Action
 * or data-fetcher try/catch blocks so navigation redirects are never swallowed.
 */
export function rethrowIfRedirect(error: unknown): void {
  if (
    error instanceof Error &&
    "digest" in error &&
    typeof error.digest === "string" &&
    error.digest.startsWith("NEXT_REDIRECT")
  ) {
    throw error;
  }
}

function getDashboardRoute(role?: string | null): string {
  if (role === "ADMIN") return ROUTES.adminDashboard;
  if (role === "SELLER") return ROUTES.sellerDashboard;
  return ROUTES.buyerDashboard;
}

function getSafeCallbackRedirect(param?: string | null): string | null {
  if (!param) return null;
  if (!param.startsWith("/") || param.startsWith("//") || param.includes("://")) {
    return null;
  }
  if (param.startsWith(ROUTES.login) || param.startsWith(ROUTES.register)) {
    return null;
  }
  return param;
}

function hasSessionCookie(reqHeaders: Headers): boolean {
  const cookieHeader = reqHeaders.get("cookie") ?? "";
  return cookieHeader.includes("better-auth.session_token");
}

async function resolveSession(
  throwIfCookieFailsDb: boolean
): Promise<AppSession | null> {
  const reqHeaders = await headers();
  let lastError: unknown = null;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      await ensureMongoConnection();
      return await auth.api.getSession({ headers: reqHeaders });
    } catch (error: unknown) {
      lastError = error;
      if (attempt < 2) {
        await new Promise((resolve) =>
          setTimeout(resolve, 250 * (attempt + 1))
        );
      }
    }
  }

  if (throwIfCookieFailsDb && lastError && hasSessionCookie(reqHeaders)) {
    throw new Error(
      "Unable to verify your session right now due to a temporary database wake-up. Please try again."
    );
  }

  return null;
}

export async function getSessionWithRetry(): Promise<AppSession | null> {
  return resolveSession(false);
}

export async function redirectIfAuthenticated(
  callbackUrl?: string | null
): Promise<void> {
  const session = await getSessionWithRetry();

  if (!session || session.user.status === "BLOCKED") {
    return;
  }

  const target =
    getSafeCallbackRedirect(callbackUrl) ??
    getDashboardRoute(session.user.role);
  redirect(target);
}

export async function requireAuth(callbackUrl?: string): Promise<AppSession> {
  const session = await resolveSession(true);

  if (!session) {
    const target = callbackUrl
      ? `${ROUTES.login}?callbackUrl=${encodeURIComponent(callbackUrl)}`
      : ROUTES.login;
    redirect(target);
  }

  return session;
}

export async function requireRole(
  ...allowedRoles: UserRole[]
): Promise<AppSession> {
  const session = await requireAuth();

  if (session.user.status === "BLOCKED") {
    redirect(ROUTES.unauthorized);
  }

  const allowed = allowedRoles.some((role) => role === session.user.role);
  if (!allowed) {
    redirect(ROUTES.unauthorized);
  }

  return session;
}

function signSessionJwt(userId: string): Promise<string> {
  return new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime("10m")
    .sign(jwtSecretKey);
}

export async function getApiToken(): Promise<string | null> {
  const session = await getSessionWithRetry();

  if (!session || session.user.status === "BLOCKED") {
    return null;
  }

  return signSessionJwt(session.user.id);
}

async function isBlockedAccount(response: Response): Promise<boolean> {
  if (response.status !== 403) {
    return false;
  }

  try {
    const body = (await response.clone().json()) as { code?: string };
    return body.code === "ACCOUNT_BLOCKED";
  } catch {
    return false;
  }
}

export async function authFetch(
  path: string,
  options: RequestInit = {}
): Promise<Response> {
  const session = await resolveSession(true);
  if (!session) {
    redirect(ROUTES.login);
  }

  if (session.user.status === "BLOCKED") {
    redirect(ROUTES.unauthorized);
  }

  const token = await signSessionJwt(session.user.id);
  const url = `${clientEnv.NEXT_PUBLIC_API_URL}${path}`;
  const method = (options.method ?? "GET").toUpperCase();
  const canRetry = method === "GET" || method === "HEAD";

  const reqHeaders = new Headers(options.headers);
  reqHeaders.set("Authorization", `Bearer ${token}`);
  if (options.body && !(options.body instanceof FormData)) {
    reqHeaders.set("Content-Type", "application/json");
  }

  const doFetch = (): Promise<Response> =>
    fetch(url, {
      ...options,
      headers: reqHeaders,
      cache: "no-store",
      signal: AbortSignal.timeout(20000),
    });

  let response: Response;
  try {
    response = await doFetch();
    if (canRetry && response.status >= 500) {
      response = await doFetch();
    }
  } catch (error: unknown) {
    if (!canRetry) {
      throw error;
    }
    response = await doFetch();
  }

  if (response.status === 401) {
    redirect(ROUTES.login);
  }

  if (await isBlockedAccount(response)) {
    try {
      await auth.api.signOut({ headers: await headers() });
    } catch {
      // Cookie mutation is disallowed during Server Component render; redirect still proceeds.
    }
    redirect(ROUTES.unauthorized);
  }

  return response;
}