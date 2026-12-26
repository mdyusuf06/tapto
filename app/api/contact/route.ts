import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { contactEnquirySchema } from "@/lib/validation";
import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabaseAdmin";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = checkRateLimit({
    namespace: "api-contact",
    key: ip,
    limit: 10,
    windowMs: 10 * 60 * 1000,
  });

  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many enquiries. Please wait a few minutes and try again." },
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
    const parsed = contactEnquirySchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Invalid contact enquiry payload.",
        },
        { status: 400 }
      );
    }

    if (isSupabaseConfigured) {
      // Persist to contact_enquiries if table exists; ignore missing-table errors gracefully
      await supabaseAdmin.from("contact_enquiries").insert({
        name: parsed.data.name,
        business_name: parsed.data.businessName || null,
        phone: parsed.data.phone,
        message: parsed.data.message,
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
