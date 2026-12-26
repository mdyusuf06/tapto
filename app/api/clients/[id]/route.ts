import { NextRequest } from "next/server";
import { verifyAdminRequest } from "@/lib/adminSession";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { isSupabaseConfigured } from "@/lib/supabaseAdmin";
import { clientIdSchema, updateClientSchema } from "@/lib/validation";
import {
  deleteClientRecord,
  noStoreJson,
  updateClientRecord,
} from "@/lib/clientsServer";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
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
    const { id: rawId } = await context.params;
    const parsedId = clientIdSchema.safeParse(rawId);
    if (!parsedId.success) {
      return noStoreJson({ error: "Invalid client id." }, 400);
    }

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

    const companyName = (
      parsed.data.companyName ?? parsed.data.clientName
    )?.trim();
    const category = parsed.data.category;
    const productGiven = (
      parsed.data.productGiven ?? parsed.data.productType
    )?.trim();

    if (!companyName || !category || !productGiven) {
      return noStoreJson(
        { error: "id, clientName, category, and productType are required." },
        400
      );
    }

    const result = await updateClientRecord({
      id: parsedId.data,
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

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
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
    const { id: rawId } = await context.params;
    const parsedId = clientIdSchema.safeParse(rawId);
    if (!parsedId.success) {
      return noStoreJson({ error: "Invalid client id." }, 400);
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
