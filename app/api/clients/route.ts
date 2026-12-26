import { NextRequest } from "next/server";
import crypto from "crypto";
import { ClientDeployment, DEFAULT_CLIENTS } from "@/lib/tapto-data";
import { verifyAdminRequest } from "@/lib/adminSession";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabaseAdmin";
import {
  MAX_IMAGE_BYTES,
  clientCategorySchema,
  clientIdSchema,
  createClientJsonSchema,
  normalizeImageMime,
  reorderClientsSchema,
  updateClientSchema,
} from "@/lib/validation";
import {
  deleteClientRecord,
  fetchOrderedRows,
  groupRowsToClients,
  noStoreJson,
  revalidateClientPages,
  seedDefaultClientsIfMissing,
  slugify,
  updateClientRecord,
  uploadBufferToSupabase,
  uploadImageToSupabase,
} from "@/lib/clientsServer";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  if (!isSupabaseConfigured) {
    return noStoreJson(
      {
        error: "Service configuration is incomplete.",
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
  const auth = await verifyAdminRequest(request);
  if (!auth.authorized) {
    return noStoreJson(
      { error: auth.status === 403 ? "Forbidden" : "Unauthorized" },
      auth.status
    );
  }

  const rl = checkRateLimit({
    namespace: "admin-clients-write",
    key: getClientIp(request),
    limit: 60,
    windowMs: 60_000,
  });
  if (!rl.allowed) {
    return noStoreJson({ error: "Too many requests. Please slow down." }, 429);
  }

  if (!isSupabaseConfigured) {
    return noStoreJson({ error: "Service configuration is incomplete." }, 500);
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
      const rawName = String(
        formData.get("clientName") ?? formData.get("companyName") ?? ""
      ).trim();
      const rawCategory = String(formData.get("category") ?? "").trim();
      const rawProduct = String(
        formData.get("productType") ?? formData.get("productGiven") ?? ""
      ).trim();

      const catParsed = clientCategorySchema.safeParse(rawCategory);
      if (
        !rawName ||
        rawName.length > 120 ||
        !catParsed.success ||
        !rawProduct ||
        rawProduct.length > 160
      ) {
        return noStoreJson(
          { error: "Valid clientName, category, and productType are required." },
          400
        );
      }

      companyName = rawName;
      category = catParsed.data;
      productGiven = rawProduct;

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

      if (files.length === 0 || files.length > 10) {
        return noStoreJson(
          { error: "Attach between 1 and 10 PNG, JPEG, or WebP files." },
          400
        );
      }

      for (const file of files) {
        if (!normalizeImageMime(file.type)) {
          return noStoreJson(
            { error: "Only PNG, JPEG, and WebP images are permitted." },
            400
          );
        }
        if (file.size > MAX_IMAGE_BYTES) {
          return noStoreJson(
            { error: "Each image must be 5 MB or smaller." },
            400
          );
        }
      }

      const slug = slugify(companyName);
      uploadedUrls = await Promise.all(
        files.map(async (file, idx) => {
          const arrayBuffer = await file.arrayBuffer();
          return uploadBufferToSupabase(
            Buffer.from(arrayBuffer),
            file.type,
            `${slug}-${stamp}-${idx + 1}`
          );
        })
      );
    } else {
      const rawBody = (await request.json()) as Record<string, unknown>;

      if (rawBody?.action === "seed") {
        const updatedRows = await seedDefaultClientsIfMissing();
        const clients = groupRowsToClients(updatedRows);
        revalidateClientPages();
        return noStoreJson(
          {
            clients,
            dbCount: updatedRows.length,
            persisted: "supabase",
          },
          201
        );
      }

      const parsed = createClientJsonSchema.safeParse(rawBody);
      if (!parsed.success) {
        return noStoreJson(
          {
            error:
              parsed.error.issues[0]?.message || "Invalid client payload.",
          },
          400
        );
      }

      companyName = (parsed.data.companyName ?? parsed.data.clientName)?.trim();
      category = parsed.data.category;
      productGiven = (parsed.data.productGiven ?? parsed.data.productType)?.trim();

      const rawImages =
        parsed.data.imagesData && parsed.data.imagesData.length > 0
          ? parsed.data.imagesData
          : parsed.data.imageData
            ? [parsed.data.imageData]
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

    const preExisting = await fetchOrderedRows();
    if (preExisting.length === 0) {
      await seedDefaultClientsIfMissing();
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
    revalidateClientPages();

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
  const auth = await verifyAdminRequest(request);
  if (!auth.authorized) {
    return noStoreJson(
      { error: auth.status === 403 ? "Forbidden" : "Unauthorized" },
      auth.status
    );
  }

  const rl = checkRateLimit({
    namespace: "admin-clients-write",
    key: getClientIp(request),
    limit: 60,
    windowMs: 60_000,
  });
  if (!rl.allowed) {
    return noStoreJson({ error: "Too many requests. Please slow down." }, 429);
  }

  if (!isSupabaseConfigured) {
    return noStoreJson({ error: "Service configuration is incomplete." }, 500);
  }

  try {
    const rawBody = await request.json();
    const parsed = updateClientSchema.safeParse(rawBody);
    if (!parsed.success) {
      return noStoreJson(
        {
          error: parsed.error.issues[0]?.message || "Invalid update payload.",
        },
        400
      );
    }

    const id = parsed.data.id;
    const companyName = (
      parsed.data.companyName ?? parsed.data.clientName
    )?.trim();
    const category = parsed.data.category;
    const productGiven = (
      parsed.data.productGiven ?? parsed.data.productType
    )?.trim();

    if (!id || !companyName || !category || !productGiven) {
      return noStoreJson(
        { error: "id, clientName, category, and productType are required." },
        400
      );
    }

    const result = await updateClientRecord({
      id,
      originalName: parsed.data.originalName,
      companyName,
      category,
      productGiven,
      image: parsed.data.image,
      images: parsed.data.images,
    });

    return noStoreJson({
      ...result,
      persisted: "supabase",
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update client.";
    return noStoreJson({ error: message }, 500);
  }
}

export async function PUT(request: NextRequest) {
  const auth = await verifyAdminRequest(request);
  if (!auth.authorized) {
    return noStoreJson(
      { error: auth.status === 403 ? "Forbidden" : "Unauthorized" },
      auth.status
    );
  }

  const rl = checkRateLimit({
    namespace: "admin-clients-write",
    key: getClientIp(request),
    limit: 60,
    windowMs: 60_000,
  });
  if (!rl.allowed) {
    return noStoreJson({ error: "Too many requests. Please slow down." }, 429);
  }

  if (!isSupabaseConfigured) {
    return noStoreJson({ error: "Service configuration is incomplete." }, 500);
  }

  try {
    const rawBody = await request.json();
    const parsed = reorderClientsSchema.safeParse(rawBody);
    if (!parsed.success) {
      return noStoreJson(
        {
          error: parsed.error.issues[0]?.message || "Invalid clients array.",
        },
        400
      );
    }

    let existingRows = await fetchOrderedRows();
    if (existingRows.length === 0) {
      existingRows = await seedDefaultClientsIfMissing();
    }

    let timeCursor = Date.now();
    for (const client of parsed.data.clients) {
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
    revalidateClientPages();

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
  const auth = await verifyAdminRequest(request);
  if (!auth.authorized) {
    return noStoreJson(
      { error: auth.status === 403 ? "Forbidden" : "Unauthorized" },
      auth.status
    );
  }

  const rl = checkRateLimit({
    namespace: "admin-clients-write",
    key: getClientIp(request),
    limit: 60,
    windowMs: 60_000,
  });
  if (!rl.allowed) {
    return noStoreJson({ error: "Too many requests. Please slow down." }, 429);
  }

  if (!isSupabaseConfigured) {
    return noStoreJson({ error: "Service configuration is incomplete." }, 500);
  }

  try {
    const rawId = request.nextUrl.searchParams.get("id");
    const parsedId = clientIdSchema.safeParse(rawId);
    if (!parsedId.success) {
      return noStoreJson({ error: "Missing or invalid client id." }, 400);
    }

    const result = await deleteClientRecord(parsedId.data);
    return noStoreJson({
      ...result,
      persisted: "supabase",
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to delete client.";
    return noStoreJson({ error: message }, 500);
  }
}
