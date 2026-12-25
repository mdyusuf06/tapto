import { NextRequest } from "next/server";
import { ClientDeployment } from "@/lib/tapto-data";
import { isSupabaseConfigured } from "@/lib/supabaseAdmin";
import {
  deleteClientRecord,
  isAdminAuthorized,
  noStoreJson,
  updateClientRecord,
} from "@/lib/clientsServer";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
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
    const { id } = await context.params;
    const body = (await request.json()) as {
      originalName?: string;
      companyName?: string;
      clientName?: string;
      category?: ClientDeployment["category"];
      productGiven?: string;
      productType?: string;
      image?: string;
      images?: string[];
    };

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

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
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
    const { id } = await context.params;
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
