CREATE TABLE public.allowed_email_domains (domain text PRIMARY KEY);
GRANT SELECT ON public.allowed_email_domains TO anon, authenticated;
GRANT ALL ON public.allowed_email_domains TO service_role;
ALTER TABLE public.allowed_email_domains ENABLE ROW LEVEL SECURITY;
CREATE POLICY domains_read ON public.allowed_email_domains FOR SELECT TO anon, authenticated USING (true);
INSERT INTO public.allowed_email_domains VALUES ('belajar.id');

CREATE OR REPLACE FUNCTION public.check_signup_domain() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF COALESCE((NEW.raw_app_meta_data->>'created_by_admin')::boolean,false) THEN RETURN NEW; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.initial_setup WHERE claimed) THEN RETURN NEW; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.allowed_email_domains d WHERE lower(NEW.email) LIKE '%@' || d.domain) THEN
    RAISE EXCEPTION 'Pendaftaran hanya untuk email resmi';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER check_signup_domain BEFORE INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.check_signup_domain();

CREATE TABLE public.berkas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nama text NOT NULL,
  path text NOT NULL UNIQUE,
  ukuran bigint NOT NULL DEFAULT 0,
  tipe text NOT NULL DEFAULT '',
  diunggah_oleh uuid DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, DELETE ON public.berkas TO authenticated;
GRANT ALL ON public.berkas TO service_role;
ALTER TABLE public.berkas ENABLE ROW LEVEL SECURITY;
CREATE POLICY berkas_read ON public.berkas FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'operator') OR public.has_role(auth.uid(),'viewer'));
CREATE POLICY berkas_insert ON public.berkas FOR INSERT TO authenticated WITH CHECK ((public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'operator')) AND diunggah_oleh = auth.uid());
CREATE POLICY berkas_delete ON public.berkas FOR DELETE TO authenticated USING (public.has_role(auth.uid(),'admin'));

CREATE POLICY berkas_obj_read ON storage.objects FOR SELECT TO authenticated USING (bucket_id='berkas' AND (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'operator') OR public.has_role(auth.uid(),'viewer')));
CREATE POLICY berkas_obj_insert ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id='berkas' AND (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'operator')));
CREATE POLICY berkas_obj_delete ON storage.objects FOR DELETE TO authenticated USING (bucket_id='berkas' AND public.has_role(auth.uid(),'admin'));