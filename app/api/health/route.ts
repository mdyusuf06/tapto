import { NextResponse } from "next/server";
import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabaseAdmin";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const STORAGE_BUCKET = "client-stands";

export async function GET() {
  const hasUrl = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const hasServiceRoleKey = Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);

  if (!isSupabaseConfigured) {
    return NextResponse.json(
      {
        ok: false,
        status: "misconfigured",
        env: {
          NEXT_PUBLIC_SUPABASE_URL: hasUrl,
          SUPABASE_SERVICE_ROLE_KEY: hasServiceRoleKey,
        },
        table: { name: "client_installations", status: "error", error: "Missing Supabase env vars" },
        storage: { bucket: STORAGE_BUCKET, status: "error", error: "Missing Supabase env vars" },
      },
      { status: 500, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }

  let tableStatus: "connected" | "error" = "error";
  let tableError: string | null = null;

  try {
    const { error } = await supabaseAdmin
      .from("client_installations")
      .select("id")
      .limit(1);

    if (error) {
      tableError = error.message;
    } else {
      tableStatus = "connected";
    }
  } catch (err) {
    tableError = err instanceof Error ? err.message : "Failed to query table";
  }

  let storageStatus: "connected" | "error" = "error";
  let storageError: string | null = null;

  try {
    const { data, error } = await supabaseAdmin.storage.getBucket(STORAGE_BUCKET);
    if (error || !data) {
      storageError = error?.message || `Bucket '${STORAGE_BUCKET}' not found`;
    } else {
      storageStatus = "connected";
    }
  } catch (err) {
    storageError = err instanceof Error ? err.message : "Failed to check bucket";
  }

  const ok = tableStatus === "connected" && storageStatus === "connected";

  return NextResponse.json(
    {
      ok,
      status: ok ? "connected" : "degraded",
      env: {
        NEXT_PUBLIC_SUPABASE_URL: hasUrl,
        SUPABASE_SERVICE_ROLE_KEY: hasServiceRoleKey,
      },
      table: {
        name: "client_installations",
        status: tableStatus,
        ...(tableError ? { error: tableError } : {}),
      },
      storage: {
        bucket: STORAGE_BUCKET,
        status: storageStatus,
        ...(storageError ? { error: storageError } : {}),
      },
    },
    {
      status: ok ? 200 : 500,
      headers: { "Cache-Control": "no-store, max-age=0" },
    }
  );
}
