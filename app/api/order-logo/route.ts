import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabaseAdmin";
import {
  MAX_IMAGE_BYTES,
  normalizeImageMime,
  verifyImageMagicBytes,
} from "@/lib/validation";

export const dynamic = "force-dynamic";

const STORAGE_BUCKET = "client-stands";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = checkRateLimit({
    namespace: "order-logo-upload",
    key: ip,
    limit: 10,
    windowMs: 10 * 60 * 1000,
  });

  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many file uploads. Please wait a few minutes." },
      {
        status: 429,
        headers: {
          "Retry-After": String(rl.retryAfterSeconds),
          "Cache-Control": "no-store",
        },
      }
    );
  }

  if (!isSupabaseConfigured) {
    return NextResponse.json(
      { fallback: true, message: "Supabase Storage is not configured." },
      { status: 503 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please attach a valid image file." },
        { status: 400 }
      );
    }

    const normalizedMime = normalizeImageMime(file.type);
    if (!normalizedMime) {
      return NextResponse.json(
        { error: "Only PNG, JPEG, or WebP logo files are supported." },
        { status: 400 }
      );
    }

    if (file.size <= 0 || file.size > MAX_IMAGE_BYTES) {
      return NextResponse.json(
        { error: "Logo file must be under 5 MB." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    if (!verifyImageMagicBytes(buffer, normalizedMime)) {
      return NextResponse.json(
        { error: "File contents do not match a valid PNG, JPEG, or WebP image." },
        { status: 400 }
      );
    }

    const ext =
      normalizedMime === "image/png"
        ? "png"
        : normalizedMime === "image/webp"
          ? "webp"
          : "jpg";

    const rawBase = file.name.replace(/\.[^.]+$/, "");
    const safeSlug =
      rawBase
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 40) || "logo";

    const objectPath = `order-logos/${Date.now()}-${safeSlug}.${ext}`;

    const { data: buckets } = await supabaseAdmin.storage.listBuckets();
    if (!buckets?.some((b) => b.name === STORAGE_BUCKET)) {
      await supabaseAdmin.storage.createBucket(STORAGE_BUCKET, {
        public: true,
        fileSizeLimit: MAX_IMAGE_BYTES,
        allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
      });
    }

    const { error: uploadError } = await supabaseAdmin.storage
      .from(STORAGE_BUCKET)
      .upload(objectPath, buffer, {
        contentType: normalizedMime,
        upsert: true,
      });

    if (uploadError) {
      return NextResponse.json(
        { fallback: true, error: uploadError.message },
        { status: 500 }
      );
    }

    const { data: urlData } = supabaseAdmin.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(objectPath);

    return NextResponse.json({ url: urlData.publicUrl }, { status: 201 });
  } catch {
    return NextResponse.json(
      { fallback: true, error: "Failed to upload logo." },
      { status: 500 }
    );
  }
}
