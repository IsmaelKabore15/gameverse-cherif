CREATE TABLE public.owner_slots (
 slot smallint PRIMARY KEY CHECK (slot IN (1,2)),
 email text NOT NULL UNIQUE CHECK (email = lower(trim(email))),
 user_id uuid UNIQUE
);
GRANT ALL ON public.owner_slots TO service_role;
ALTER TABLE public.owner_slots ENABLE ROW LEVEL SECURITY;
INSERT INTO public.owner_slots (slot,email,user_id)
SELECT row_number() OVER (ORDER BY u.created_at)::smallint, lower(u.email), u.id
FROM auth.users u JOIN public.user_roles r ON r.user_id=u.id
WHERE r.role='admin' AND u.email_confirmed_at IS NOT NULL
ORDER BY u.created_at LIMIT 2;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
 SELECT EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id=_user_id AND r.role=_role
 AND (_role <> 'admin' OR EXISTS (
 SELECT 1 FROM public.owner_slots s JOIN auth.users u ON u.id=s.user_id
 WHERE s.user_id=_user_id AND u.email_confirmed_at IS NOT NULL AND lower(u.email)=s.email)));
$$;

CREATE OR REPLACE FUNCTION public.assign_first_admin()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public
AS $$
BEGIN
 IF NEW.email_confirmed_at IS NOT NULL THEN
   UPDATE public.owner_slots SET user_id=NEW.id
   WHERE email=lower(NEW.email) AND (user_id IS NULL OR user_id=NEW.id);
   IF EXISTS (SELECT 1 FROM public.owner_slots WHERE user_id=NEW.id AND email=lower(NEW.email)) THEN
     INSERT INTO public.user_roles(user_id,role) VALUES (NEW.id,'admin') ON CONFLICT DO NOTHING;
   END IF;
 END IF;
 RETURN NEW;
END;
$$;
CREATE TRIGGER owner_access_on_verified_email AFTER UPDATE OF email_confirmed_at,email ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.assign_first_admin();

CREATE OR REPLACE FUNCTION public.validate_owner_role()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public
AS $$
BEGIN
 IF NEW.role='admin' AND NOT EXISTS (
 SELECT 1 FROM public.owner_slots s JOIN auth.users u ON u.id=s.user_id
 WHERE s.user_id=NEW.user_id AND s.email=lower(u.email) AND u.email_confirmed_at IS NOT NULL
 ) THEN RAISE EXCEPTION 'Owner account is not authorized'; END IF;
 RETURN NEW;
END;
$$;
CREATE TRIGGER validate_owner_role BEFORE INSERT OR UPDATE ON public.user_roles FOR EACH ROW EXECUTE FUNCTION public.validate_owner_role();

CREATE TABLE public.orders (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 customer_name text NOT NULL CHECK (length(trim(customer_name)) BETWEEN 1 AND 120),
 phone text NOT NULL DEFAULT '' CHECK (length(phone)<=30),
 articles text NOT NULL CHECK (length(trim(articles)) BETWEEN 1 AND 3000),
 total integer NOT NULL CHECK (total>=0),
 status text NOT NULL DEFAULT 'Nouvelle' CHECK (status IN ('Nouvelle','Confirmée','Livrée','Annulée')),
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT,INSERT,UPDATE,DELETE ON public.orders TO authenticated;
GRANT ALL ON public.orders TO service_role;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY owners_manage_orders ON public.orders FOR ALL TO authenticated
USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER orders_touch BEFORE UPDATE ON public.orders FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE TABLE public.site_settings (
 id smallint PRIMARY KEY DEFAULT 1 CHECK (id=1),
 delivery_fee integer NOT NULL DEFAULT 2000 CHECK (delivery_fee>=0),
 free_delivery_threshold integer NOT NULL DEFAULT 50000 CHECK (free_delivery_threshold>=0),
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.site_settings TO anon;
GRANT SELECT,INSERT,UPDATE ON public.site_settings TO authenticated;
GRANT ALL ON public.site_settings TO service_role;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY public_read_delivery_settings ON public.site_settings FOR SELECT TO anon,authenticated USING (true);
CREATE POLICY owners_insert_settings ON public.site_settings FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY owners_update_settings ON public.site_settings FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER settings_touch BEFORE UPDATE ON public.site_settings FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();