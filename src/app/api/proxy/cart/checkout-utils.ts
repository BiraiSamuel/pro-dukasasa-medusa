// app/(client)/api/proxy/cart/checkout-utils.ts
import { cookies } from "next/headers";

/**
 * Fetch with retry and timeout
 */
export async function fetchWithRetry(
  url: string,
  options: RequestInit,
  timeout = 15000, // 15s
  retries = 2
): Promise<Response> {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const controller = new AbortController();
      const id = setTimeout(() => controller.abort(), timeout);

      const res = await fetch(url, { ...options, signal: controller.signal });

      clearTimeout(id);
      return res;
    } catch (err: unknown) {
      clearTimeout(undefined);
      const error = err instanceof Error ? err : new Error("Unknown fetch error");

      if (attempt === retries) throw error;

      console.warn(`Fetch attempt ${attempt} failed, retrying...`, error);
    }
  }

  // Should never reach here
  throw new Error("Failed to fetch after retries");
}

/**
 * Resolve auth headers: Prefer Bearer token > Bagisto session cookie
 */
export async function resolveAuthHeaders(req?: Request): Promise<Record<string, string>> {
  const authHeader = req?.headers.get("authorization");
  const cookieStore = await cookies();

  const sessionCookie =
    cookieStore.get("bagisto_session")?.value ||
    cookieStore.get("bagisto-session")?.value ||
    "";

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };

  if (authHeader?.startsWith("Bearer ")) {
    headers.Authorization = authHeader;
  } else if (sessionCookie) {
    headers.Cookie = `bagisto_session=${sessionCookie}`;
  }

  return headers;
}