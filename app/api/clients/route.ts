import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { ClientDeployment, DEFAULT_CLIENTS } from "@/lib/tapto-data";
import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabaseAdmin";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const STORAGE_BUCKET = "client-stands";
const PUBLIC_URL_MARKER = `/storage/v1/object/public/${STORAGE_BUCKET}/`;

interface ClientInstallationRow {
  id: string;
  client_name: string;
  category: string;
  product_type: string;
  image_url: string;
  created_at: string;
}

function isAuthorized(request: NextRequest): boolean {
  const expected = process.env.ADMIN_PASSCODE || "tapto2026";
  const provided = request.headers.get("x-admin-passcode");
  return Boolean(provided && provided === expected);
}

function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "client"
  );
}

async function ensureStorageBucket(): Promise<void> {
  const { error } = await supabaseAdmin.storage.getBucket(STORAGE_BUCKET);
  if (error) {
    await supabaseAdmin.storage.createBucket(STORAGE_BUCKET, {
      public: true,
      fileSizeLimit: 10485760,
      allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
    });
  }
}

async function uploadBufferToSupabase(
  buffer: Buffer,
  mimeType: string,
  filePrefix: string
): Promise<string> {
  const rawExt = mimeType.split("/")[1]?.toLowerCase() || "jpg";
  const ext = rawExt === "jpeg" ? "jpg" : rawExt;
  const objectPath = `${filePrefix}.${ext}`;

  await ensureStorageBucket();

  const { error: uploadError } = await supabaseAdmin.storage
    .from(STORAGE_BUCKET)
    .upload(objectPath, buffer, {
      contentType: mimeType,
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

async function uploadImageToSupabase(
  imageData: string,
  filePrefix: string
): Promise<string> {
  const match = imageData.match(
    /^data:(image\/(webp|jpeg|jpg|png));base64,(.+)$/i
  );
  if (!match) return imageData;

  const mimeType = match[1].toLowerCase();
  const buffer = Buffer.from(match[3], "base64");
  return uploadBufferToSupabase(buffer, mimeType, filePrefix);
}

function extractStorageObjectPath(url: string): string | null {
  const idx = url.indexOf(PUBLIC_URL_MARKER);
  if (idx === -1) return null;
  return decodeURIComponent(url.slice(idx + PUBLIC_URL_MARKER.length));
}

function groupRowsToClients(rows: ClientInstallationRow[]): ClientDeployment[] {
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

async function fetchOrderedRows(): Promise<ClientInstallationRow[]> {
  const { data, error } = await supabaseAdmin
    .from("client_installations")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Supabase query failed: ${error.message}`);
  }

  return (data ?? []) as ClientInstallationRow[];
}

function noStoreJson(body: unknown, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store, max-age=0" },
  });
}

export async function GET() {
  if (!isSupabaseConfigured) {
    return noStoreJson(
      {
        error:
          "Supabase environment variables (NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY) are missing.",
      },
      500
    );
  }

  try {
    const rows = await fetchOrderedRows();
    if (rows.length === 0) {
      return noStoreJson({
        clients: DEFAULT_CLIENTS,
        dbCount: 0,
        source: "defaults-empty-db",
      });
    }
    const clients = groupRowsToClients(rows);
    return noStoreJson({
      clients,
      dbCount: rows.length,
      source: "supabase",
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Database error";
    return noStoreJson({ error: message }, 500);
  }
}

export async function POST(request: NextRequest) {
  if (!isAuthorized(request)) {
    return noStoreJson({ error: "Unauthorized" }, 401);
  }

  if (!isSupabaseConfigured) {
    return noStoreJson(
      {
        error:
          "Supabase environment variables (NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY) are missing.",
      },
      500
    );
  }

  try {
    const contentType = request.headers.get("content-type") || "";
    let companyName: string | undefined;
    let category: ClientDeployment["category"] | undefined;
    let productGiven: string | undefined;
    let uploadedUrls: string[] = [];

    const stamp = Date.now();

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      companyName = String(
        formData.get("clientName") ?? formData.get("companyName") ?? ""
      ).trim();
      category = String(
        formData.get("category") ?? ""
      ).trim() as ClientDeployment["category"];
      productGiven = String(
        formData.get("productType") ?? formData.get("productGiven") ?? ""
      ).trim();

      const filesFromMulti = formData
        .getAll("files")
        .filter((v): v is File => v instanceof File && v.size > 0);
      const singleFile = formData.get("file");
      const files =
        filesFromMulti.length > 0
          ? filesFromMulti
          : singleFile instanceof File && singleFile.size > 0
            ? [singleFile]
            : [];

      if (!companyName || !category || !productGiven || files.length === 0) {
        return noStoreJson(
          { error: "All fields and at least one image file are required." },
          400
        );
      }

      const slug = slugify(companyName);
      uploadedUrls = await Promise.all(
        files.map(async (file, idx) => {
          const arrayBuffer = await file.arrayBuffer();
          return uploadBufferToSupabase(
            Buffer.from(arrayBuffer),
            file.type || "image/jpeg",
            `${slug}-${stamp}-${idx + 1}`
          );
        })
      );
    } else {
      const body = (await request.json()) as {
        action?: string;
        companyName?: string;
        clientName?: string;
        category?: ClientDeployment["category"];
        productGiven?: string;
        productType?: string;
        imageData?: string;
        imagesData?: string[];
      };

      // One-click seed action for empty client_installations table
      if (body.action === "seed") {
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

        const updatedRows = await fetchOrderedRows();
        const clients = groupRowsToClients(updatedRows);
        return noStoreJson(
          {
            clients,
            dbCount: updatedRows.length,
            persisted: "supabase",
          },
          201
        );
      }

      companyName = (body.companyName ?? body.clientName)?.trim();
      category = body.category;
      productGiven = (body.productGiven ?? body.productType)?.trim();

      const rawImages =
        Array.isArray(body.imagesData) && body.imagesData.length > 0
          ? body.imagesData
          : body.imageData
            ? [body.imageData]
            : [];

      if (!companyName || !category || !productGiven || rawImages.length === 0) {
        return noStoreJson(
          { error: "All fields and at least one image are required." },
          400
        );
      }

      const slug = slugify(companyName);
      uploadedUrls = await Promise.all(
        rawImages.map((img, idx) =>
          uploadImageToSupabase(img, `${slug}-${stamp}-${idx + 1}`)
        )
      );
    }

    const nowMs = Date.now();
    const rowsToInsert = uploadedUrls.map((url, idx) => ({
      id: crypto.randomUUID(),
      client_name: companyName!,
      category: category!,
      product_type: productGiven!,
      image_url: url,
      created_at: new Date(nowMs - idx * 20).toISOString(),
    }));

    const { error: insertError } = await supabaseAdmin
      .from("client_installations")
      .insert(rowsToInsert);

    if (insertError) {
      throw new Error(`Supabase insert failed: ${insertError.message}`);
    }

    const updatedRows = await fetchOrderedRows();
    const clients = groupRowsToClients(updatedRows);

    return noStoreJson(
      {
        client: clients[0],
        clients,
        dbCount: updatedRows.length,
        persisted: "supabase",
      },
      201
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to process upload.";
    return noStoreJson({ error: message }, 500);
  }
}

export async function PATCH(request: NextRequest) {
  if (!isAuthorized(request)) {
    return noStoreJson({ error: "Unauthorized" }, 401);
  }

  if (!isSupabaseConfigured) {
    return noStoreJson(
      {
        error:
          "Supabase environment variables (NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY) are missing.",
      },
      500
    );
  }

  try {
    const body = (await request.json()) as {
      id?: string;
      originalName?: string;
      companyName?: string;
      clientName?: string;
      category?: ClientDeployment["category"];
      productGiven?: string;
      productType?: string;
      image?: string;
      images?: string[];
    };

    const id = body.id;
    const companyName = (body.companyName ?? body.clientName)?.trim();
    const category = body.category;
    const productGiven = (body.productGiven ?? body.productType)?.trim();

    if (!id || !companyName || !category || !productGiven) {
      return noStoreJson(
        { error: "id, clientName, category, and productType are required." },
        400
      );
    }

    const existingRows = await fetchOrderedRows();
    const anchorRow = existingRows.find((r) => r.id === id);

    if (!anchorRow) {
      return noStoreJson(
        {
          error:
            "Client row not found in Supabase. Click 'Seed Default Clients' first if the table was empty.",
        },
        404
      );
    }

    const matchNameKey = (body.originalName || anchorRow.client_name)
      .trim()
      .toLowerCase();
    const brandRows = existingRows.filter(
      (r) => r.client_name.trim().toLowerCase() === matchNameKey
    );

    const inputImages =
      Array.isArray(body.images) && body.images.length > 0
        ? body.images
        : body.image
          ? [body.image]
          : brandRows.map((r) => r.image_url);

    const slug = slugify(companyName);
    const stamp = Date.now();
    const resolvedUrls = await Promise.all(
      inputImages.map((src, idx) =>
        src.startsWith("data:image/")
          ? uploadImageToSupabase(src, `${slug}-${stamp}-${idx + 1}`)
          : Promise.resolve(src)
      )
    );

    // Clean up any removed Supabase Storage objects belonging only to this brand
    const nextSet = new Set(resolvedUrls);
    const removedPaths = brandRows
      .filter((r) => !nextSet.has(r.image_url))
      .map((r) => extractStorageObjectPath(r.image_url))
      .filter((p): p is string => Boolean(p));

    if (removedPaths.length > 0) {
      await supabaseAdmin.storage.from(STORAGE_BUCKET).remove(removedPaths);
    }

    // Fast direct row update when photo count stays 1-to-1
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
      // Multi-photo brand update: preserve brand's top timestamp order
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
    const clients = groupRowsToClients(updatedRows);

    return noStoreJson({
      clients,
      dbCount: updatedRows.length,
      persisted: "supabase",
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update client.";
    return noStoreJson({ error: message }, 500);
  }
}

export async function PUT(request: NextRequest) {
  if (!isAuthorized(request)) {
    return noStoreJson({ error: "Unauthorized" }, 401);
  }

  if (!isSupabaseConfigured) {
    return noStoreJson(
      {
        error:
          "Supabase environment variables (NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY) are missing.",
      },
      500
    );
  }

  try {
    const body = (await request.json()) as { clients?: ClientDeployment[] };
    if (!Array.isArray(body.clients)) {
      return noStoreJson({ error: "Invalid clients array." }, 400);
    }

    const existingRows = await fetchOrderedRows();
    let timeCursor = Date.now();

    // Update created_at timestamps directly per existing row so order persists safely
    for (const client of body.clients) {
      const key = client.companyName.trim().toLowerCase();
      const matchingRows = existingRows.filter(
        (r) => r.client_name.trim().toLowerCase() === key
      );

      for (const row of matchingRows) {
        const { error: updErr } = await supabaseAdmin
          .from("client_installations")
          .update({ created_at: new Date(timeCursor).toISOString() })
          .eq("id", row.id);
        if (updErr) {
          throw new Error(`Supabase reorder failed: ${updErr.message}`);
        }
        timeCursor -= 100;
      }
    }

    const updatedRows = await fetchOrderedRows();
    const clients = groupRowsToClients(updatedRows);

    return noStoreJson({
      clients,
      dbCount: updatedRows.length,
      persisted: "supabase",
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to reorder clients.";
    return noStoreJson({ error: message }, 500);
  }
}

export async function DELETE(request: NextRequest) {
  if (!isAuthorized(request)) {
    return noStoreJson({ error: "Unauthorized" }, 401);
  }

  if (!isSupabaseConfigured) {
    return noStoreJson(
      {
        error:
          "Supabase environment variables (NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY) are missing.",
      },
      500
    );
  }

  try {
    const id = request.nextUrl.searchParams.get("id");
    if (!id) {
      return noStoreJson({ error: "Missing client id." }, 400);
    }

    const existingRows = await fetchOrderedRows();
    const targetRow = existingRows.find((r) => r.id === id);

    if (!targetRow) {
      const clients = groupRowsToClients(existingRows);
      return noStoreJson({
        clients,
        dbCount: existingRows.length,
        persisted: "supabase",
      });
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
    const clients = groupRowsToClients(remainingRows);

    return noStoreJson({
      clients,
      dbCount: remainingRows.length,
      persisted: "supabase",
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to delete client.";
    return noStoreJson({ error: message }, 500);
  }
}
