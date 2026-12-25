import { NextRequest } from "next/server";
import crypto from "crypto";
import { ClientDeployment, DEFAULT_CLIENTS } from "@/lib/tapto-data";
import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabaseAdmin";
import {
  deleteClientRecord,
  fetchOrderedRows,
  groupRowsToClients,
  isAdminAuthorized,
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
  if (!isAdminAuthorized(request)) {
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

      if (body.action === "seed") {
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

    // If DB was empty before first upload, seed defaults first so existing gallery cards stay intact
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
  if (!isAdminAuthorized(request)) {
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

    const result = await updateClientRecord({
      id,
      originalName: body.originalName,
      companyName,
      category,
      productGiven,
      image: body.image,
      images: body.images,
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
  if (!isAdminAuthorized(request)) {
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

    let existingRows = await fetchOrderedRows();
    if (existingRows.length === 0) {
      existingRows = await seedDefaultClientsIfMissing();
    }

    let timeCursor = Date.now();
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
  if (!isAdminAuthorized(request)) {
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

    const result = await deleteClientRecord(id);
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
