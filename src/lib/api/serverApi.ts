import { authFetch, rethrowIfRedirect } from "@/lib/auth/session";

interface ApiEnvelope<T> {
  success?: boolean;
  message?: string;
  data?: T;
}

export type ServerActionResult<T> =
  | { success: true; message: string; data: T }
  | { success: false; message: string };

export async function fetchServerData<T>(path: string): Promise<T | null> {
  try {
    const response = await authFetch(path);
    if (!response.ok) {
      return null;
    }

    const json = (await response.json()) as ApiEnvelope<T>;
    if (!json.success || json.data === undefined) {
      return null;
    }

    return json.data;
  } catch (error: unknown) {
    rethrowIfRedirect(error);
    return null;
  }
}

export async function mutateServerData<T>(
  path: string,
  options: RequestInit,
  fallbackError: string
): Promise<ServerActionResult<T>> {
  try {
    const response = await authFetch(path, options);
    const json = (await response.json()) as ApiEnvelope<T>;

    if (!response.ok || !json.success || json.data === undefined) {
      return {
        success: false,
        message: json.message ?? fallbackError,
      };
    }

    return {
      success: true,
      message: json.message ?? "Action completed",
      data: json.data,
    };
  } catch (error: unknown) {
    rethrowIfRedirect(error);
    return {
      success: false,
      message: "Could not reach server. Please try again.",
    };
  }
}