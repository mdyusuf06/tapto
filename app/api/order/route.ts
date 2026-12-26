import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { standOrderSchema } from "@/lib/validation";
import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabaseAdmin";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = checkRateLimit({
    namespace: "api-order",
    key: ip,
    limit: 10,
    windowMs: 10 * 60 * 1000,
  });

  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many order requests. Please wait a few minutes and try again." },
      {
        status: 429,
        headers: {
          "Retry-After": String(rl.retryAfterSeconds),
          "Cache-Control": "no-store",
        },
      }
    );
  }

  try {
    const rawBody = await request.json();
    const parsed = standOrderSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid order details.",
        },
        { status: 400 }
      );
    }

    if (isSupabaseConfigured) {
      await supabaseAdmin.from("stand_orders").insert({
        product_id: parsed.data.productId,
        product_name: parsed.data.productName,
        customer_name: parsed.data.name,
        company_name: parsed.data.companyName,
        phone: parsed.data.phone,
        quantity: parsed.data.quantity,
        upi_id: parsed.data.upiId || null,
        google_maps_link: parsed.data.googleMapsLink || null,
        instagram_handle: parsed.data.instagramHandle || null,
        custom_requirements: parsed.data.customRequirements || null,
        logo_url: parsed.data.logoUrl || null,
        notes: parsed.data.notes || null,
      });
    }

    return NextResponse.json(
      { ok: true },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }
}
