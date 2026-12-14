-- Tapto Client Portfolio Schema (Supabase Postgres + Storage)

CREATE TABLE IF NOT EXISTS public.client_installations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_name TEXT NOT NULL,
  category TEXT NOT NULL,
  product_type TEXT NOT NULL,
  image_url TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.client_installations ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'client_installations'
      AND policyname = 'Public read client installations'
  ) THEN
    CREATE POLICY "Public read client installations"
      ON public.client_installations
      FOR SELECT
      USING (true);
  END IF;
END $$;

INSERT INTO storage.buckets (id, name, public)
VALUES ('client-stands', 'client-stands', true)
ON CONFLICT (id) DO UPDATE SET public = true;
