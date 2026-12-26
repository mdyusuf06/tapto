import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export function isSupabaseAuthConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export async function createSupabaseServerClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    return null;
  }

  const cookieStore = await cookies();

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Server Component renders cannot mutate cookies directly; proxy handles refresh
        }
      },
    },
  });
}

export async function verifySupabaseAdminUser(): Promise<{
  authenticated: boolean;
  authorized: boolean;
  userId?: string;
  email?: string;
}> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { authenticated: false, authorized: false };
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return { authenticated: false, authorized: false };
  }

  // Only inspect server-controlled app_metadata (never user_metadata) or admin_users allowlist
  const hasAppMetadataAdmin = user.app_metadata?.role === "admin";
  if (hasAppMetadataAdmin) {
    return {
      authenticated: true,
      authorized: true,
      userId: user.id,
      email: user.email,
    };
  }

  const { data: adminRow } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (adminRow?.user_id === user.id) {
    return {
      authenticated: true,
      authorized: true,
      userId: user.id,
      email: user.email,
    };
  }

  return {
    authenticated: true,
    authorized: false,
    userId: user.id,
    email: user.email,
  };
}
