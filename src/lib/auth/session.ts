import { SignJWT } from "jose";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ROUTES, type UserRole } from "@/constants/domain";
import { clientEnv } from "@/lib/env";
import { serverEnv } from "@/lib/server-env";
import { auth } from "./auth";

export type AppSession = typeof auth.$Infer.Session;

const jwtSecretKey = new TextEncoder().encode(serverEnv.JWT_SECRET);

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

export async function getSessionWithRetry(): Promise<AppSession | null> {
  const reqHeaders = await headers();

  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      return await auth.api.getSession({ headers: reqHeaders });
    } catch {
      // Retry once for transient cold-start connection hiccups.
    }
  }

  return null;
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
  const session = await getSessionWithRetry();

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

export async function getApiToken(): Promise<string | null> {
  const session = await getSessionWithRetry();

  if (!session || session.user.status === "BLOCKED") {
    return null;
  }

  return new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(session.user.id)
    .setIssuedAt()
    .setExpirationTime("10m")
    .sign(jwtSecretKey);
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
  const token = await getApiToken();
  if (!token) {
    redirect(ROUTES.login);
  }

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
    await auth.api.signOut({ headers: await headers() });
    redirect(ROUTES.login);
  }

  return response;
}