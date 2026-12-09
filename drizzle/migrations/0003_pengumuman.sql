CREATE TABLE public.pengumuman (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  judul text NOT NULL CHECK (length(trim(judul)) > 0),
  isi text NOT NULL DEFAULT '',
  penting boolean NOT NULL DEFAULT false,
  dibuat_oleh uuid DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.pengumuman TO authenticated;
GRANT ALL ON public.pengumuman TO service_role;
ALTER TABLE public.pengumuman ENABLE ROW LEVEL SECURITY;
CREATE POLICY "aktif baca" ON public.pengumuman FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = auth.uid() AND r.active));
CREATE POLICY "penulis tambah" ON public.pengumuman FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = auth.uid() AND r.active AND r.role IN ('admin','operator')));
CREATE POLICY "penulis ubah" ON public.pengumuman FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = auth.uid() AND r.active AND r.role IN ('admin','operator')));
CREATE POLICY "admin hapus" ON public.pengumuman FOR DELETE TO authenticated USING (EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = auth.uid() AND r.active AND r.role = 'admin'));