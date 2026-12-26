-- ============================================================================
-- Tapto Security-Hardened Supabase Postgres & Storage Schema
-- Run this complete migration in the Supabase SQL Editor.
-- ============================================================================

-- 1. Admin Users Allowlist (Server / SQL-Editor Managed Only)
-- Populate after creating an admin user in Supabase Auth:
--   INSERT INTO public.admin_users (user_id, email)
--   VALUES ('<AUTH_USER_UUID>', 'admin@tapto.co.in')
--   ON CONFLICT (user_id) DO NOTHING;
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.admin_users FROM anon;
REVOKE INSERT, UPDATE, DELETE ON TABLE public.admin_users FROM authenticated;

DROP POLICY IF EXISTS "Admins can read own record" ON public.admin_users;
CREATE POLICY "Admins can read own record"
  ON public.admin_users
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- 2. Verified Admin Check Helper (NEVER trusts mutable user_metadata)
CREATE OR REPLACE FUNCTION public.is_tapto_admin()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
  SELECT
    auth.uid() IS NOT NULL
    AND (
      (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
      OR EXISTS (
        SELECT 1
        FROM public.admin_users au
        WHERE au.user_id = auth.uid()
      )
    );
$$;

REVOKE ALL ON FUNCTION public.is_tapto_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_tapto_admin() TO authenticated, service_role;

-- 3. Public Client Portfolio Table (Public Read, Admin-Only Write)
CREATE TABLE IF NOT EXISTS public.client_installations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_name TEXT NOT NULL,
  category TEXT NOT NULL,
  product_type TEXT NOT NULL,
  image_url TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.client_installations ENABLE ROW LEVEL SECURITY;

REVOKE INSERT, UPDATE, DELETE ON TABLE public.client_installations FROM anon;

DROP POLICY IF EXISTS "Public read client installations" ON public.client_installations;
CREATE POLICY "Public read client installations"
  ON public.client_installations
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admin insert client installations" ON public.client_installations;
CREATE POLICY "Admin insert client installations"
  ON public.client_installations
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_tapto_admin());

DROP POLICY IF EXISTS "Admin update client installations" ON public.client_installations;
CREATE POLICY "Admin update client installations"
  ON public.client_installations
  FOR UPDATE
  TO authenticated
  USING (public.is_tapto_admin())
  WITH CHECK (public.is_tapto_admin());

DROP POLICY IF EXISTS "Admin delete client installations" ON public.client_installations;
CREATE POLICY "Admin delete client installations"
  ON public.client_installations
  FOR DELETE
  TO authenticated
  USING (public.is_tapto_admin());

-- 4. Public Lead / Contact Enquiries (Public INSERT-Only, Admin-Only Read/Manage)
CREATE TABLE IF NOT EXISTS public.contact_enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  business_name TEXT,
  phone TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.contact_enquiries ENABLE ROW LEVEL SECURITY;

REVOKE SELECT, UPDATE, DELETE ON TABLE public.contact_enquiries FROM anon;

DROP POLICY IF EXISTS "Public insert contact enquiries" ON public.contact_enquiries;
CREATE POLICY "Public insert contact enquiries"
  ON public.contact_enquiries
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admin read contact enquiries" ON public.contact_enquiries;
CREATE POLICY "Admin read contact enquiries"
  ON public.contact_enquiries
  FOR SELECT
  TO authenticated
  USING (public.is_tapto_admin());

DROP POLICY IF EXISTS "Admin update contact enquiries" ON public.contact_enquiries;
CREATE POLICY "Admin update contact enquiries"
  ON public.contact_enquiries
  FOR UPDATE
  TO authenticated
  USING (public.is_tapto_admin())
  WITH CHECK (public.is_tapto_admin());

DROP POLICY IF EXISTS "Admin delete contact enquiries" ON public.contact_enquiries;
CREATE POLICY "Admin delete contact enquiries"
  ON public.contact_enquiries
  FOR DELETE
  TO authenticated
  USING (public.is_tapto_admin());

-- 5. Stand Orders Table (Public INSERT-Only, Admin-Only Read/Manage)
CREATE TABLE IF NOT EXISTS public.stand_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id TEXT NOT NULL,
  product_name TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  company_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity >= 1 AND quantity <= 5000),
  upi_id TEXT,
  google_maps_link TEXT,
  instagram_handle TEXT,
  custom_requirements TEXT,
  logo_url TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.stand_orders ENABLE ROW LEVEL SECURITY;

REVOKE SELECT, UPDATE, DELETE ON TABLE public.stand_orders FROM anon;

DROP POLICY IF EXISTS "Public insert stand orders" ON public.stand_orders;
CREATE POLICY "Public insert stand orders"
  ON public.stand_orders
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admin read stand orders" ON public.stand_orders;
CREATE POLICY "Admin read stand orders"
  ON public.stand_orders
  FOR SELECT
  TO authenticated
  USING (public.is_tapto_admin());

DROP POLICY IF EXISTS "Admin update stand orders" ON public.stand_orders;
CREATE POLICY "Admin update stand orders"
  ON public.stand_orders
  FOR UPDATE
  TO authenticated
  USING (public.is_tapto_admin())
  WITH CHECK (public.is_tapto_admin());

DROP POLICY IF EXISTS "Admin delete stand orders" ON public.stand_orders;
CREATE POLICY "Admin delete stand orders"
  ON public.stand_orders
  FOR DELETE
  TO authenticated
  USING (public.is_tapto_admin());

-- 6. Storage Bucket & Strict Object Policies (5 MB Limit, PNG/JPEG/WebP Only)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'client-stands',
  'client-stands',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp']::text[]
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp']::text[];

DROP POLICY IF EXISTS "Public read client-stands objects" ON storage.objects;
CREATE POLICY "Public read client-stands objects"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'client-stands');

DROP POLICY IF EXISTS "Admin insert client-stands objects" ON storage.objects;
CREATE POLICY "Admin insert client-stands objects"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'client-stands' AND public.is_tapto_admin());

DROP POLICY IF EXISTS "Admin update client-stands objects" ON storage.objects;
CREATE POLICY "Admin update client-stands objects"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (bucket_id = 'client-stands' AND public.is_tapto_admin())
  WITH CHECK (bucket_id = 'client-stands' AND public.is_tapto_admin());

DROP POLICY IF EXISTS "Admin delete client-stands objects" ON storage.objects;
CREATE POLICY "Admin delete client-stands objects"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'client-stands' AND public.is_tapto_admin());
