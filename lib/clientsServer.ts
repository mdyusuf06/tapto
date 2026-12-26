import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import crypto from "crypto";
import { ClientDeployment, DEFAULT_CLIENTS } from "@/lib/tapto-data";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import {
  MAX_IMAGE_BYTES,
  normalizeImageMime,
  verifyImageMagicBytes,
} from "@/lib/validation";

export const STORAGE_BUCKET = "client-stands";
const PUBLIC_URL_MARKER = `/storage/v1/object/public/${STORAGE_BUCKET}/`;

export interface ClientInstallationRow {
  id: string;
  client_name: string;
  category: string;
  product_type: string;
  image_url: string;
  created_at: string;
}

export function noStoreJson(body: unknown, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store, max-age=0" },
  });
}

export function revalidateClientPages() {
  try {
    revalidatePath("/clients");
    revalidatePath("/");
  } catch {
    // Non-fatal in environments without Next static cache context
  }
}

export function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "client"
  );
}

export async function ensureStorageBucket(): Promise<void> {
  const { error } = await supabaseAdmin.storage.getBucket(STORAGE_BUCKET);
  if (error) {
    const { error: createErr } = await supabaseAdmin.storage.createBucket(
      STORAGE_BUCKET,
      {
        public: true,
        fileSizeLimit: MAX_IMAGE_BYTES,
        allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
      }
    );
    if (
      createErr &&
      !createErr.message.toLowerCase().includes("already")
    ) {
      throw new Error(`Supabase Storage bucket error: ${createErr.message}`);
    }
  }
}

export async function uploadBufferToSupabase(
  buffer: Buffer,
  mimeType: string,
  filePrefix: string
): Promise<string> {
  const normalizedMime = normalizeImageMime(mimeType);
  if (!normalizedMime) {
    throw new Error("Unsupported image format. Only PNG, JPEG, and WebP are allowed.");
  }
  if (buffer.length > MAX_IMAGE_BYTES) {
    throw new Error("Image file size must be 5 MB or less.");
  }
  if (!verifyImageMagicBytes(buffer, normalizedMime)) {
    throw new Error("Uploaded file content does not match its declared image type.");
  }

  const ext =
    normalizedMime === "image/png"
      ? "png"
      : normalizedMime === "image/webp"
        ? "webp"
        : "jpg";
  const objectPath = `${filePrefix}.${ext}`;

  await ensureStorageBucket();

  const { error: uploadError } = await supabaseAdmin.storage
    .from(STORAGE_BUCKET)
    .upload(objectPath, buffer, {
      contentType: normalizedMime,
      upsert: true,
    });

  if (uploadError) {
    throw new Error(`Supabase Storage upload failed: ${uploadError.message}`);
  }

  const { data } = supabaseAdmin.storage
    .from(STORAGE_BUCKET)
    .getPublicUrl(objectPath);

  return data.publicUrl;
}

export async function uploadImageToSupabase(
  imageData: string,
  filePrefix: string
): Promise<string> {
  if (!imageData.startsWith("data:")) {
    return imageData;
  }

  const match = imageData.match(
    /^data:(image\/(webp|jpeg|jpg|png));base64,([A-Za-z0-9+/=]+)$/i
  );
  if (!match) {
    throw new Error("Unsupported or malformed image data URI.");
  }

  const mimeType = match[1].toLowerCase();
  const buffer = Buffer.from(match[3], "base64");
  return uploadBufferToSupabase(buffer, mimeType, filePrefix);
}

export function extractStorageObjectPath(url: string): string | null {
  const idx = url.indexOf(PUBLIC_URL_MARKER);
  if (idx === -1) return null;
  return decodeURIComponent(url.slice(idx + PUBLIC_URL_MARKER.length));
}

export function groupRowsToClients(
  rows: ClientInstallationRow[]
): ClientDeployment[] {
  const map = new Map<string, ClientDeployment>();

  for (const row of rows) {
    const key = row.client_name.trim().toLowerCase();
    const existing = map.get(key);
    if (existing) {
      const prevImages = existing.images ?? [existing.image];
      if (!prevImages.includes(row.image_url)) {
        existing.images = [...prevImages, row.image_url];
      }
    } else {
      map.set(key, {
        id: row.id,
        companyName: row.client_name,
        category: row.category as ClientDeployment["category"],
        productGiven: row.product_type,
        image: row.image_url,
        images: [row.image_url],
        createdAt: row.created_at,
      });
    }
  }

  return Array.from(map.values());
}

export async function fetchOrderedRows(): Promise<ClientInstallationRow[]> {
  const { data, error } = await supabaseAdmin
    .from("client_installations")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Supabase query failed: ${error.message}`);
  }

  return (data ?? []) as ClientInstallationRow[];
}

export async function seedDefaultClientsIfMissing(): Promise<ClientInstallationRow[]> {
  const existingRows = await fetchOrderedRows();
  const existingKeys = new Set(
    existingRows.map((r) => r.client_name.trim().toLowerCase())
  );
  const baseTime = Date.now() - 60_000;
  const missingDefaults = DEFAULT_CLIENTS.filter(
    (c) => !existingKeys.has(c.companyName.trim().toLowerCase())
  );

  if (missingDefaults.length > 0) {
    const seedRows = missingDefaults.map((client, idx) => ({
      id: crypto.randomUUID(),
      client_name: client.companyName,
      category: client.category,
      product_type: client.productGiven,
      image_url: client.image,
      created_at: new Date(baseTime - idx * 1000).toISOString(),
    }));

    const { error: seedErr } = await supabaseAdmin
      .from("client_installations")
      .insert(seedRows);

    if (seedErr) {
      throw new Error(`Supabase seed failed: ${seedErr.message}`);
    }
  }

  return fetchOrderedRows();
}

export async function updateClientRecord(params: {
  id: string;
  originalName?: string;
  companyName: string;
  category: ClientDeployment["category"];
  productGiven: string;
  image?: string;
  images?: string[];
}): Promise<{ clients: ClientDeployment[]; dbCount: number }> {
  const { id, originalName, companyName, category, productGiven, image, images } =
    params;

  let existingRows = await fetchOrderedRows();

  // If DB was empty when the admin edited a default client, seed defaults first so edits persist cleanly
  if (existingRows.length === 0) {
    existingRows = await seedDefaultClientsIfMissing();
  }

  const defaultClientById = DEFAULT_CLIENTS.find((c) => c.id === id);
  const targetLookupName = (
    originalName ||
    defaultClientById?.companyName ||
    companyName
  )
    .trim()
    .toLowerCase();

  let anchorRow = existingRows.find((r) => r.id === id);
  if (!anchorRow) {
    anchorRow = existingRows.find(
      (r) => r.client_name.trim().toLowerCase() === targetLookupName
    );
  }

  const slug = slugify(companyName);
  const stamp = Date.now();

  if (!anchorRow) {
    const fallbackImages =
      Array.isArray(images) && images.length > 0
        ? images
        : image
          ? [image]
          : defaultClientById
            ? [defaultClientById.image]
            : [];

    if (fallbackImages.length === 0) {
      throw new Error("Client record not found in Supabase and no image supplied.");
    }

    const resolvedUrls = await Promise.all(
      fallbackImages.map((src, idx) =>
        src.startsWith("data:image/")
          ? uploadImageToSupabase(src, `${slug}-${stamp}-${idx + 1}`)
          : Promise.resolve(src)
      )
    );

    const nowMs = Date.now();
    const newRows = resolvedUrls.map((url, idx) => ({
      id: crypto.randomUUID(),
      client_name: companyName,
      category,
      product_type: productGiven,
      image_url: url,
      created_at: new Date(nowMs - idx * 10).toISOString(),
    }));

    const { error: insErr } = await supabaseAdmin
      .from("client_installations")
      .insert(newRows);
    if (insErr) {
      throw new Error(`Supabase insert failed: ${insErr.message}`);
    }

    const updatedRows = await fetchOrderedRows();
    revalidateClientPages();
    return {
      clients: groupRowsToClients(updatedRows),
      dbCount: updatedRows.length,
    };
  }

  const matchNameKey = (originalName || anchorRow.client_name)
    .trim()
    .toLowerCase();
  const brandRows = existingRows.filter(
    (r) => r.client_name.trim().toLowerCase() === matchNameKey
  );

  const inputImages =
    Array.isArray(images) && images.length > 0
      ? images
      : image
        ? [image]
        : brandRows.map((r) => r.image_url);

  const resolvedUrls = await Promise.all(
    inputImages.map((src, idx) =>
      src.startsWith("data:image/")
        ? uploadImageToSupabase(src, `${slug}-${stamp}-${idx + 1}`)
        : Promise.resolve(src)
    )
  );

  const nextSet = new Set(resolvedUrls);
  const removedPaths = brandRows
    .filter((r) => !nextSet.has(r.image_url))
    .map((r) => extractStorageObjectPath(r.image_url))
    .filter((p): p is string => Boolean(p));

  if (removedPaths.length > 0) {
    await supabaseAdmin.storage.from(STORAGE_BUCKET).remove(removedPaths);
  }

  if (brandRows.length === 1 && resolvedUrls.length === 1) {
    const { error: updateErr } = await supabaseAdmin
      .from("client_installations")
      .update({
        client_name: companyName,
        category,
        product_type: productGiven,
        image_url: resolvedUrls[0],
      })
      .eq("id", brandRows[0].id);

    if (updateErr) {
      throw new Error(`Supabase update failed: ${updateErr.message}`);
    }
  } else {
    const topTimestamp = new Date(brandRows[0].created_at).getTime();
    const brandIds = brandRows.map((r) => r.id);

    const { error: delErr } = await supabaseAdmin
      .from("client_installations")
      .delete()
      .in("id", brandIds);
    if (delErr) {
      throw new Error(`Supabase update failed: ${delErr.message}`);
    }

    const replacementRows = resolvedUrls.map((url, idx) => ({
      id: idx === 0 ? brandRows[0].id : crypto.randomUUID(),
      client_name: companyName,
      category,
      product_type: productGiven,
      image_url: url,
      created_at: new Date(topTimestamp - idx * 10).toISOString(),
    }));

    const { error: insErr } = await supabaseAdmin
      .from("client_installations")
      .insert(replacementRows);
    if (insErr) {
      throw new Error(`Supabase insert failed: ${insErr.message}`);
    }
  }

  const updatedRows = await fetchOrderedRows();
  revalidateClientPages();
  return {
    clients: groupRowsToClients(updatedRows),
    dbCount: updatedRows.length,
  };
}

export async function deleteClientRecord(
  id: string
): Promise<{ clients: ClientDeployment[]; dbCount: number }> {
  let existingRows = await fetchOrderedRows();
  if (existingRows.length === 0) {
    existingRows = await seedDefaultClientsIfMissing();
  }

  const defaultById = DEFAULT_CLIENTS.find((c) => c.id === id);
  const targetRow =
    existingRows.find((r) => r.id === id) ||
    (defaultById
      ? existingRows.find(
          (r) =>
            r.client_name.trim().toLowerCase() ===
            defaultById.companyName.trim().toLowerCase()
        )
      : undefined);

  if (!targetRow) {
    return {
      clients: groupRowsToClients(existingRows),
      dbCount: existingRows.length,
    };
  }

  const targetKey = targetRow.client_name.trim().toLowerCase();
  const rowsToDelete = existingRows.filter(
    (r) => r.client_name.trim().toLowerCase() === targetKey
  );

  const storagePaths = rowsToDelete
    .map((r) => extractStorageObjectPath(r.image_url))
    .filter((p): p is string => Boolean(p));

  if (storagePaths.length > 0) {
    await supabaseAdmin.storage.from(STORAGE_BUCKET).remove(storagePaths);
  }

  const idsToDelete = rowsToDelete.map((r) => r.id);
  const { error: deleteErr } = await supabaseAdmin
    .from("client_installations")
    .delete()
    .in("id", idsToDelete);

  if (deleteErr) {
    throw new Error(`Supabase delete failed: ${deleteErr.message}`);
  }

  const remainingRows = await fetchOrderedRows();
  revalidateClientPages();
  return {
    clients: groupRowsToClients(remainingRows),
    dbCount: remainingRows.length,
  };
}
