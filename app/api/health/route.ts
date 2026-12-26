import { NextRequest, NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/adminSession";
import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabaseAdmin";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const STORAGE_BUCKET = "client-stands";

export async function GET(request: NextRequest) {
  const auth = await verifyAdminRequest(request);
  if (!auth.authorized) {
    return NextResponse.json(
      { error: auth.status === 403 ? "Forbidden" : "Unauthorized" },
      { status: auth.status, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }

  if (!isSupabaseConfigured) {
    return NextResponse.json(
      {
        ok: false,
        status: "misconfigured",
        table: { name: "client_installations", status: "error" },
        storage: { bucket: STORAGE_BUCKET, status: "error" },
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
