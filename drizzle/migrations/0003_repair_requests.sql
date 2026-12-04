CREATE TABLE public.repair_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL CHECK (char_length(full_name) BETWEEN 2 AND 120),
  whatsapp text NOT NULL CHECK (whatsapp ~ '^[0-9 +().-]{8,25}$'),
  console_type text NOT NULL CHECK (char_length(console_type) BETWEEN 2 AND 60),
  service_type text NOT NULL CHECK (service_type IN ('Entretien','Réparation','Diagnostic')),
  description text NOT NULL CHECK (char_length(description) BETWEEN 5 AND 2000),
  photo_path text CHECK (photo_path IS NULL OR photo_path ~ '^demandes/[A-Za-z0-9._-]+$'),
  status text NOT NULL DEFAULT 'Nouvelle demande' CHECK (status IN ('Nouvelle demande','En cours','Terminée','Refusée')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX repair_requests_created_idx ON public.repair_requests (created_at DESC);
GRANT INSERT ON public.repair_requests TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.repair_requests TO authenticated;
GRANT ALL ON public.repair_requests TO service_role;
ALTER TABLE public.repair_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Visitors send repair requests" ON public.repair_requests FOR INSERT TO anon, authenticated
  WITH CHECK (status = 'Nouvelle demande');
CREATE POLICY "Owners read repair requests" ON public.repair_requests FOR SELECT TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Owners update repair requests" ON public.repair_requests FOR UPDATE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Owners delete repair requests" ON public.repair_requests FOR DELETE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')));
CREATE TRIGGER repair_requests_touch BEFORE UPDATE ON public.repair_requests FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE POLICY "Visitors upload repair photos" ON storage.objects FOR INSERT TO anon, authenticated
  WITH CHECK (bucket_id = 'repair-photos' AND name ~ '^demandes/[A-Za-z0-9._-]+$');
CREATE POLICY "Owners read repair photos" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'repair-photos' AND (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Owners delete repair photos" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'repair-photos' AND (select public.has_role((select auth.uid()), 'admin')));