"use server";

import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

const BAGISTO_BASE_URL =
  process.env.BAGISTO_BASE_URL || "https://ecovoltslimited.dukasasa.co.ke";

/**
 * Resolve auth headers: Bearer token > Bagisto session cookie
 */
async function resolveAuthHeader(req?: NextRequest): Promise<Record<string, string>> {
  const authHeader = req?.headers.get("authorization");
  const cookieStore = await cookies();
  const session =
    cookieStore.get("bagisto_session")?.value ||
    cookieStore.get("bagisto-session")?.value ||
    "";

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };

  if (authHeader?.startsWith("Bearer ")) {
    headers.Authorization = authHeader;
  } else if (session) {
    headers.Cookie = `bagisto_session=${session}`;
  }

  return headers;
}

/**
 * GET /api/proxy/cart - fetch cart
 */
export async function GET(req: NextRequest) {
  try {
    const headers = {
      "User-Agent": "Next.js Cart Proxy",
      ...(await resolveAuthHeader(req)),
    };

    const res = await fetch(`${BAGISTO_BASE_URL}/api/checkout/cart`, {
      method: "GET",
      headers,
      cache: "no-store",
    });

    const text = await res.text();
    let data: Record<string, unknown>;

    try {
      data = JSON.parse(text) as Record<string, unknown>;
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid response from Bagisto", raw: text },
        { status: 500 }
      );
    }

    if (!res.ok) {
      return NextResponse.json(
        { success: false, message: "Failed to fetch cart", error: data },
        { status: res.status }
      );
    }

    return NextResponse.json({ success: true, cart: data });
  } catch (err: unknown) {
    console.error("❌ GET Cart Error:", err);
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      { success: false, message: "Unexpected error.", error: message },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/proxy/cart - remove item
 */
export async function DELETE(req: NextRequest) {
  const { item_id } = (await req.json()) as { item_id?: string };
  if (!item_id) return NextResponse.json({ success: false, message: "Missing item_id" }, { status: 400 });

  try {
    const headers = {
      "User-Agent": "Next.js Cart Removal",
      ...(await resolveAuthHeader(req)),
    };

    const res = await fetch(`${BAGISTO_BASE_URL}/api/checkout/cart/remove-item/${item_id}`, {
      method: "GET", // Bagisto uses GET
      headers,
      cache: "no-store",
    });

    const text = await res.text();
    let data: Record<string, unknown>;

    try {
      data = JSON.parse(text) as Record<string, unknown>;
    } catch {
      return NextResponse.json({ success: false, message: "Invalid JSON response", raw: text }, { status: res.status });
    }

    if (!res.ok) {
      return NextResponse.json({ success: false, message: "Failed to delete item", error: data }, { status: res.status });
    }

    return NextResponse.json({ success: true, result: data });
  } catch (err: unknown) {
    console.error("❌ Delete Cart Item Error:", err);
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ success: false, message: "Failed to delete item.", error: message }, { status: 500 });
  }
}

/**
 * PATCH /api/proxy/cart - update item qty
 */
export async function PATCH(req: NextRequest) {
  const payload = (await req.json()) as { item_id?: string; quantity?: number };
  const { item_id, quantity } = payload;

  if (!item_id || typeof quantity !== "number") {
    return NextResponse.json({ success: false, message: "Missing or invalid item_id/quantity" }, { status: 400 });
  }

  try {
    const headers = {
      "User-Agent": "Next.js Cart Update",
      "Content-Type": "application/json",
      ...(await resolveAuthHeader(req)),
    };

    const res = await fetch(`${BAGISTO_BASE_URL}/api/checkout/cart/update`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({ qty: { [item_id]: quantity } }),
      cache: "no-store",
    });

    const data = (await res.json()) as Record<string, unknown>;

    if (!res.ok) {
      return NextResponse.json({ success: false, message: "Failed to update quantity", error: data }, { status: res.status });
    }

    return NextResponse.json({ success: true, cart: data });
  } catch (err: unknown) {
    console.error("❌ Update Quantity Error:", err);
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ success: false, message: "Failed to update cart.", error: message }, { status: 500 });
  }
}