import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { ClientDeployment, DEFAULT_CLIENTS } from "@/lib/tapto-data";
import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabaseAdmin";

export const dynamic = "force-dynamic";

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

async function seedDefaultsIfEmpty(): Promise<ClientInstallationRow[]> {
  const rows = await fetchOrderedRows();
  if (rows.length > 0) return rows;

  const baseTime = Date.now() - 60_000;
  const seedRows = DEFAULT_CLIENTS.map((client, idx) => ({
    id: crypto.randomUUID(),
    client_name: client.companyName,
    category: client.category,
    product_type: client.productGiven,
    image_url: client.image,
    created_at: new Date(baseTime - idx * 1000).toISOString(),
  }));

  const { error } = await supabaseAdmin
    .from("client_installations")
    .insert(seedRows);

  if (error) {
    throw new Error(`Supabase seed failed: ${error.message}`);
  }

  return fetchOrderedRows();
}

export async function GET() {
  if (!isSupabaseConfigured) {
    return NextResponse.json(
      { clients: DEFAULT_CLIENTS, source: "fallback-no-env" },
      { status: 200 }
    );
  }

  try {
    const rows = await seedDefaultsIfEmpty();
    const clients = groupRowsToClients(rows);
    return NextResponse.json({ clients, source: "supabase" });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Database error";
    return NextResponse.json(
      { error: message, clients: DEFAULT_CLIENTS, source: "fallback-error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isSupabaseConfigured) {
    return NextResponse.json(
      { error: "Supabase environment variables are not configured." },
      { status: 500 }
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
        return NextResponse.json(
          { error: "All fields and at least one image file are required." },
          { status: 400 }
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
        companyName?: string;
        clientName?: string;
        category?: ClientDeployment["category"];
        productGiven?: string;
        productType?: string;
        imageData?: string;
        imagesData?: string[];
      };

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
        return NextResponse.json(
          { error: "All fields and at least one image are required." },
          { status: 400 }
        );
      }

      const slug = slugify(companyName);
      uploadedUrls = await Promise.all(
        rawImages.map((img, idx) =>
          uploadImageToSupabase(img, `${slug}-${stamp}-${idx + 1}`)
        )
      );
    }

    // Ensure defaults are seeded first if DB was empty, so new upload appears above them
    await seedDefaultsIfEmpty();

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

    return NextResponse.json(
      {
        client: clients[0],
        clients,
        persisted: "supabase",
      },
      { status: 201 }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to process upload.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isSupabaseConfigured) {
    return NextResponse.json(
      { error: "Supabase environment variables are not configured." },
      { status: 500 }
    );
  }

  try {
    const body = (await request.json()) as { clients?: ClientDeployment[] };
    if (!Array.isArray(body.clients)) {
      return NextResponse.json(
        { error: "Invalid clients array." },
        { status: 400 }
      );
    }

    const stamp = Date.now();
    const normalizedRows: ClientInstallationRow[] = [];
    let timeCursor = Date.now();

    for (const client of body.clients) {
      const slug = slugify(client.companyName);
      const list =
        Array.isArray(client.images) && client.images.length > 0
          ? client.images
          : [client.image];

      const resolvedUrls = await Promise.all(
        list.map((src, idx) =>
          src.startsWith("data:image/")
            ? uploadImageToSupabase(src, `${slug}-${stamp}-${idx + 1}`)
            : Promise.resolve(src)
        )
      );

      for (const url of resolvedUrls) {
        normalizedRows.push({
          id: crypto.randomUUID(),
          client_name: client.companyName.trim(),
          category: client.category,
          product_type: client.productGiven.trim(),
          image_url: url,
          created_at: new Date(timeCursor).toISOString(),
        });
        timeCursor -= 50;
      }
    }

    const existingRows = await fetchOrderedRows();
    const existingIds = existingRows.map((r) => r.id);

    // Clean up any orphaned Storage objects no longer referenced
    const nextUrlSet = new Set(normalizedRows.map((r) => r.image_url));
    const removedStoragePaths = existingRows
      .filter((r) => !nextUrlSet.has(r.image_url))
      .map((r) => extractStorageObjectPath(r.image_url))
      .filter((p): p is string => Boolean(p));

    if (removedStoragePaths.length > 0) {
      await supabaseAdmin.storage
        .from(STORAGE_BUCKET)
        .remove(removedStoragePaths);
    }

    if (existingIds.length > 0) {
      const { error: deleteErr } = await supabaseAdmin
        .from("client_installations")
        .delete()
        .in("id", existingIds);
      if (deleteErr) {
        throw new Error(`Failed to update table: ${deleteErr.message}`);
      }
    }

    if (normalizedRows.length > 0) {
      const { error: insertErr } = await supabaseAdmin
        .from("client_installations")
        .insert(normalizedRows);
      if (insertErr) {
        throw new Error(`Failed to save updated rows: ${insertErr.message}`);
      }
    }

    const updatedRows = await fetchOrderedRows();
    const clients = groupRowsToClients(updatedRows);

    return NextResponse.json({
      clients,
      persisted: "supabase",
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update clients.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isSupabaseConfigured) {
    return NextResponse.json(
      { error: "Supabase environment variables are not configured." },
      { status: 500 }
    );
  }

  try {
    const id = request.nextUrl.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Missing client id." }, { status: 400 });
    }

    const existingRows = await fetchOrderedRows();
    const targetRow = existingRows.find((r) => r.id === id);

    if (!targetRow) {
      const clients = groupRowsToClients(existingRows);
      return NextResponse.json({ clients, persisted: "supabase" });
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

    return NextResponse.json({
      clients,
      persisted: "supabase",
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to delete client.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
