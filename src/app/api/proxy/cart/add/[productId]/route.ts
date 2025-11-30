import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

const BAGISTO_URL = "https://kenyaeastklad.dukasasa.co.ke";

interface BagistoCartResponse {
  success?: boolean;
  message?: string;
  data?: unknown;
  error?: {
    message?: string;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

export async function POST(
  req: NextRequest,
  { params }: { params: { productId: string } }
) {
  const body = await req.json();

  // ✅ Await cookies
  const cookieStore = await cookies();
  const bagistoSession = cookieStore.get("bagisto_session");

  const authHeader = req.headers.get("authorization");

  console.log("🛒 Add to Cart Start", { productId: params.productId, body, bagistoSession: bagistoSession?.value });

  const headers: Record<string, string> = {
    Accept: "application/json",
    "Content-Type": "application/json",
  };

  if (authHeader?.startsWith("Bearer ")) headers.Authorization = authHeader;
  else if (bagistoSession?.value) headers.Cookie = `bagisto_session=${bagistoSession.value}`;

  try {
    const bagistoRes = await fetch(
      `${BAGISTO_URL}/api/checkout/cart/add/${params.productId}`,
      { method: "POST", headers, body: JSON.stringify(body) }
    );

    const rawText = await bagistoRes.text();
    let json: BagistoCartResponse;

    try {
      json = JSON.parse(rawText);
    } catch {
      console.error("❌ Bagisto returned non-JSON:", rawText);
      return NextResponse.json(
        { success: false, message: "Invalid JSON from Bagisto", raw: rawText },
        { status: 500 }
      );
    }

    const nextRes = NextResponse.json({ success: bagistoRes.ok, data: json }, { status: bagistoRes.status });

    // ✅ Update cookie if Bagisto refreshed it
    const setCookie = bagistoRes.headers.get("set-cookie");
    if (setCookie) {
      const match = setCookie.match(/bagisto_session=([^;]+);/);
      if (match) {
        nextRes.cookies.set("bagisto_session", match[1], { path: "/", httpOnly: true });
        console.log("🍪 Updated bagisto_session cookie");
      }
    }

    return nextRes;
  } catch (error: unknown) {
    console.error("❌ Cart Add Failed:", error);
    return NextResponse.json(
      { success: false, message: "Failed to add to cart", error: (error as Error).message },
      { status: 500 }
    );
  }
}