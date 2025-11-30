import { NextResponse } from "next/server";
import { fetchWithRetry, resolveAuthHeaders } from "../checkout-utils";

const BAGISTO_BASE_URL =
  process.env.BAGISTO_BASE_URL || "https://kenyaeastklad.dukasasa.co.ke";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const headers = await resolveAuthHeaders(req);

    const res = await fetchWithRetry(`${BAGISTO_BASE_URL}/api/checkout/save-payment`, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      cache: "no-store",
    });

    // Bagisto should return JSON
    const data: Record<string, unknown> = await res.json();

    return NextResponse.json(data, { status: res.status });
  } catch (err: unknown) {
    console.error("❌ Save payment error:", err);
    const message = err instanceof Error ? err.message : String(err);

    return NextResponse.json(
      {
        success: false,
        message: "Save payment failed",
        error: message,
      },
      { status: 500 }
    );
  }
}