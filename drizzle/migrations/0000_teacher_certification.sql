CREATE TYPE public.app_role AS ENUM ('admin','operator','viewer');
CREATE TYPE public.certificate_status AS ENUM ('Berhak','Tidak Berhak');
CREATE TABLE public.user_roles (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE, role public.app_role NOT NULL DEFAULT 'viewer', active boolean NOT NULL DEFAULT true, UNIQUE(user_id));
GRANT SELECT ON public.user_roles TO authenticated; GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE FUNCTION public.has_role(_user_id uuid,_role public.app_role) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=_user_id AND role=_role AND active) $$;
REVOKE ALL ON FUNCTION public.has_role(uuid,public.app_role) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION public.has_role(uuid,public.app_role) TO authenticated,service_role;
CREATE POLICY roles_read ON public.user_roles FOR SELECT TO authenticated USING(user_id=auth.uid() OR public.has_role(auth.uid(),'admin'));
CREATE TABLE public.initial_setup (id boolean PRIMARY KEY DEFAULT true CHECK(id), claimed boolean NOT NULL DEFAULT false);
GRANT ALL ON public.initial_setup TO service_role; ALTER TABLE public.initial_setup ENABLE ROW LEVEL SECURITY;
INSERT INTO public.initial_setup(id,claimed) VALUES(true,false);
CREATE FUNCTION public.assign_initial_role() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE first_account boolean; BEGIN UPDATE public.initial_setup SET claimed=true WHERE id=true AND claimed=false RETURNING true INTO first_account; INSERT INTO public.user_roles(user_id,role) VALUES(NEW.id,CASE WHEN first_account THEN 'admin'::public.app_role ELSE 'viewer'::public.app_role END); RETURN NEW; END $$;
CREATE TRIGGER assign_initial_role AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.assign_initial_role();
REVOKE ALL ON FUNCTION public.assign_initial_role() FROM PUBLIC,anon,authenticated;
CREATE TABLE public.guru(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), nama text NOT NULL CHECK(length(trim(nama))>0), email text NOT NULL CHECK(email ~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'), sekolah text, status_sertifikat public.certificate_status NOT NULL DEFAULT 'Tidak Berhak', created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), diubah_oleh uuid);
GRANT SELECT,INSERT,UPDATE,DELETE ON public.guru TO authenticated; GRANT ALL ON public.guru TO service_role;
ALTER TABLE public.guru ENABLE ROW LEVEL SECURITY;
CREATE UNIQUE INDEX guru_email_unique ON public.guru(lower(email));
CREATE POLICY guru_read ON public.guru FOR SELECT TO authenticated USING(public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'operator') OR public.has_role(auth.uid(),'viewer'));
CREATE POLICY guru_insert ON public.guru FOR INSERT TO authenticated WITH CHECK(public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'operator'));
CREATE POLICY guru_update ON public.guru FOR UPDATE TO authenticated USING(public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'operator')) WITH CHECK(public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'operator'));
CREATE POLICY guru_delete ON public.guru FOR DELETE TO authenticated USING(public.has_role(auth.uid(),'admin'));
CREATE TABLE public.audit_log(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),guru_id uuid NOT NULL,aksi text NOT NULL CHECK(aksi IN ('tambah','edit','hapus')),data_sebelum jsonb,data_sesudah jsonb,user_id uuid,waktu timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.audit_log TO authenticated; GRANT ALL ON public.audit_log TO service_role;
ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY audit_read ON public.audit_log FOR SELECT TO authenticated USING(public.has_role(auth.uid(),'admin'));
CREATE INDEX audit_waktu_idx ON public.audit_log(waktu DESC); CREATE INDEX audit_guru_idx ON public.audit_log(guru_id); CREATE INDEX audit_user_idx ON public.audit_log(user_id);
CREATE FUNCTION public.stamp_guru() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN NEW.nama=trim(NEW.nama); NEW.email=lower(trim(NEW.email)); NEW.updated_at=now(); NEW.diubah_oleh=auth.uid(); RETURN NEW; END $$;
CREATE TRIGGER stamp_guru BEFORE INSERT OR UPDATE ON public.guru FOR EACH ROW EXECUTE FUNCTION public.stamp_guru();
CREATE FUNCTION public.audit_guru() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN INSERT INTO public.audit_log(guru_id,aksi,data_sebelum,data_sesudah,user_id) VALUES(COALESCE(NEW.id,OLD.id),CASE TG_OP WHEN 'INSERT' THEN 'tambah' WHEN 'UPDATE' THEN 'edit' ELSE 'hapus' END,CASE WHEN TG_OP <> 'INSERT' THEN to_jsonb(OLD) ELSE NULL END,CASE WHEN TG_OP <> 'DELETE' THEN to_jsonb(NEW) ELSE NULL END,auth.uid()); RETURN COALESCE(NEW,OLD); END $$;
REVOKE ALL ON FUNCTION public.audit_guru() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER audit_guru AFTER INSERT OR UPDATE OR DELETE ON public.guru FOR EACH ROW EXECUTE FUNCTION public.audit_guru();
INSERT INTO public.guru(nama,email,sekolah,status_sertifikat) VALUES
('Yusuf Maulana, S.Pd.','yusuf.maulana@example.com','SD Negeri Harapan 01','Berhak'),
('Siti Nurhaliza, S.Pd.','siti.nurhaliza@example.com','SD Negeri Harapan 01','Berhak'),
('Ahmad Fauzi, S.Pd.','ahmad.fauzi@example.com','SD Negeri Cendekia 02','Tidak Berhak'),
('Dewi Lestari, S.Pd.','dewi.lestari@example.com','SD Negeri Cendekia 02','Berhak'),
('Budi Santoso, S.Pd.','budi.santoso@example.com','SD Pelita Bangsa','Tidak Berhak'),
('Rina Anggraini, S.Pd.','rina.anggraini@example.com','SD Pelita Bangsa','Berhak'),
('Hendra Wijaya, S.Pd.','hendra.wijaya@example.com','SD Negeri Harapan 01','Berhak'),
('Nur Aisyah, S.Pd.','nur.aisyah@example.com','SD Negeri Tunas 03','Tidak Berhak'),
('Rizky Pratama, S.Pd.','rizky.pratama@example.com','SD Negeri Tunas 03','Berhak'),
('Fitri Handayani, S.Pd.','fitri.handayani@example.com','SD Pelita Bangsa','Berhak');