DROP POLICY IF EXISTS public_read_delivery_settings ON public.site_settings;
CREATE POLICY public_read_delivery_settings ON public.site_settings FOR SELECT TO anon, authenticated USING (id = 1);