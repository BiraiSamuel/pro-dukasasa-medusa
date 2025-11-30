// app/(client)/api/proxy/cart/checkout/route.ts
import { NextResponse } from "next/server";
import { fetchWithRetry, resolveAuthHeaders } from "../checkout-utils";

const BAGISTO_BASE_URL =
  process.env.BAGISTO_BASE_URL || "https://kenyaeastklad.dukasasa.co.ke";

export async function POST(req: Request) {
  try {
    const headers = await resolveAuthHeaders(req);

    // Bagisto expects empty body for final checkout
    const res = await fetchWithRetry(`${BAGISTO_BASE_URL}/api/checkout/save-order`, {
      method: "POST",
      headers,
      body: JSON.stringify({}),
      cache: "no-store",
    });

    const text = await res.text();

    let data: Record<string, unknown>;
    try {
      data = JSON.parse(text) as Record<string, unknown>;
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid JSON from Bagisto during checkout", raw: text },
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
    console.error("❌ Checkout error:", err);

    const message =
      err instanceof Error ? err.message : "Checkout failed due to an unknown error.";

    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}