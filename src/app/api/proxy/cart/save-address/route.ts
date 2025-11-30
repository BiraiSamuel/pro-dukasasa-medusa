import { NextResponse } from "next/server";
import { fetchWithRetry, resolveAuthHeaders } from "../checkout-utils";

const BAGISTO_BASE_URL =
  process.env.BAGISTO_BASE_URL || "https://kenyaeastklad.dukasasa.co.ke";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const headers = await resolveAuthHeaders(req);

    const res = await fetchWithRetry(`${BAGISTO_BASE_URL}/api/checkout/save-address`, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      cache: "no-store",
    });

    const text = await res.text();
    let data: Record<string, unknown>;

    try {
      data = JSON.parse(text) as Record<string, unknown>;
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid JSON from Bagisto", raw: text },
        { status: 500 }
      );
    }

    const nextRes = NextResponse.json(data, { status: res.status });

    // Forward Bagisto session cookie if refreshed
    const setCookie = res.headers.get("set-cookie");
    if (setCookie) {
      const match = setCookie.match(/bagisto_session=([^;]+);/);
      if (match) {
        nextRes.cookies.set("bagisto_session", match[1], { httpOnly: true, path: "/" });
      }
    }

    return nextRes;
  } catch (err: unknown) {
    console.error("❌ Save address error:", err);
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      { success: false, message: "Save address failed", error: message },
      { status: 500 }
    );
  }
}