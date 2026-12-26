import { NextRequest, NextResponse } from "next/server";
import {
  attachAdminSessionCookie,
  clearAdminSessionCookie,
  createSignedAdminSessionToken,
  verifyAdminRequest,
  verifyPasscodeServerSide,
} from "@/lib/adminSession";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import {
  createSupabaseServerClient,
  isSupabaseAuthConfigured,
} from "@/lib/supabaseServer";
import { adminLoginSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const auth = await verifyAdminRequest(request);
  return NextResponse.json(
    {
      authenticated: auth.authorized,
      supabaseAuthEnabled: isSupabaseAuthConfigured(),
      passcodeEnabled: Boolean(process.env.ADMIN_PASSCODE),
    },
    {
      status: auth.authorized ? 200 : auth.status,
      headers: { "Cache-Control": "no-store, max-age=0" },
    }
  );
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = checkRateLimit({
    namespace: "admin-login",
    key: ip,
    limit: 5,
    windowMs: 15 * 60 * 1000,
  });

  if (!rl.allowed) {
    return NextResponse.json(
      {
        authenticated: false,
        error: "Too many login attempts. Please try again later.",
      },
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
    const parsed = adminLoginSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { authenticated: false, error: "Invalid credentials format." },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    // Mode A: @supabase/ssr email/password authentication
    if ("email" in parsed.data) {
      const supabase = await createSupabaseServerClient();
      if (!supabase) {
        return NextResponse.json(
          {
            authenticated: false,
            error: "Supabase Auth is not configured on this server.",
          },
          { status: 503, headers: { "Cache-Control": "no-store" } }
        );
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: parsed.data.email,
        password: parsed.data.password,
      });

      if (error || !data.user) {
        return NextResponse.json(
          { authenticated: false, error: "Invalid email or password." },
          { status: 401, headers: { "Cache-Control": "no-store" } }
        );
      }

      // Check verified admin role (app_metadata or admin_users allowlist — never user_metadata)
      const isMetadataAdmin = data.user.app_metadata?.role === "admin";
      let isAllowlistedAdmin = isMetadataAdmin;

      if (!isAllowlistedAdmin) {
        const { data: adminRow } = await supabase
          .from("admin_users")
          .select("user_id")
          .eq("user_id", data.user.id)
          .maybeSingle();
        isAllowlistedAdmin = adminRow?.user_id === data.user.id;
      }

      if (!isAllowlistedAdmin) {
        await supabase.auth.signOut();
        return NextResponse.json(
          {
            authenticated: false,
            error: "Forbidden: this account is not an authorized admin.",
          },
          { status: 403, headers: { "Cache-Control": "no-store" } }
        );
      }

      return NextResponse.json(
        { authenticated: true, method: "supabase-ssr" },
        { status: 200, headers: { "Cache-Control": "no-store" } }
      );
    }

    // Mode B: Server-only ADMIN_PASSCODE (no hardcoded default) -> signed HttpOnly cookie
    if (!process.env.ADMIN_PASSCODE) {
      return NextResponse.json(
        {
          authenticated: false,
          error:
            "Passcode login is disabled because ADMIN_PASSCODE is not configured.",
        },
        { status: 503, headers: { "Cache-Control": "no-store" } }
      );
    }

    if (!verifyPasscodeServerSide(parsed.data.passcode)) {
      return NextResponse.json(
        { authenticated: false, error: "Invalid passcode." },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      );
    }

    const token = createSignedAdminSessionToken("tapto-admin");
    if (!token) {
      return NextResponse.json(
        { authenticated: false, error: "Failed to initialize admin session." },
        { status: 500, headers: { "Cache-Control": "no-store" } }
      );
    }

    const response = NextResponse.json(
      { authenticated: true, method: "signed-cookie" },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
    attachAdminSessionCookie(response, token);
    return response;
  } catch {
    return NextResponse.json(
      { authenticated: false, error: "Invalid request body." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }
}

export async function DELETE() {
  const supabase = await createSupabaseServerClient();
  if (supabase) {
    await supabase.auth.signOut();
  }

  const response = NextResponse.json(
    { authenticated: false },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
  clearAdminSessionCookie(response);
  return response;
}
