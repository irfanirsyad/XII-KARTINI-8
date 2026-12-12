-- =============================================================================
-- XII KARTINI 8 — CLASS OF 2026
-- Initial Supabase PostgreSQL Schema, RLS Policies & Storage Buckets
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Helper function: auto-update updated_at
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- -----------------------------------------------------------------------------
-- 1. ADMIN USERS (Single Role: Pengurus Inti)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL DEFAULT 'Pengurus Kelas',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Helper RLS function: check if current authenticated user is an admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- -----------------------------------------------------------------------------
-- 2. SITE SETTINGS (Singleton row id = 1)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.site_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  class_name TEXT NOT NULL DEFAULT 'XII Kartini 8',
  cohort_label TEXT NOT NULL DEFAULT 'Class of 2026',
  hero_tagline TEXT NOT NULL DEFAULT 'Kumpulan momen, tawa, dan kenangan terbaik kita selama bersama.',
  hero_bg_url TEXT NOT NULL DEFAULT 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1800&q=85',
  hero_cutout_url TEXT DEFAULT NULL,
  manifesto_text TEXT NOT NULL DEFAULT 'Kami bukan sekadar tiga puluh enam nama di lembar absensi. Dari canggungnya hari pertama, riuhnya jam kosong di bangku belakang, hingga pelukan haru di malam perpisahan—semua tersimpan hangat di ruang arsip ini.',
  reunion_at TIMESTAMPTZ NOT NULL DEFAULT '2031-05-20T09:00:00+07:00',
  raw_archive_url TEXT DEFAULT '#galeri',
  footer_quote TEXT NOT NULL DEFAULT 'Sampai jumpa di puncak kesuksesan.',
  footer_note TEXT NOT NULL DEFAULT 'Kapan pun rindu dengan riuhnya bangku belakang dan cerita sekolah, buka kembali arsip ini.',
  total_students_override INTEGER DEFAULT 36,
  total_moments_label TEXT NOT NULL DEFAULT '120+',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 3. TIMELINE PHASES (Alur Berbasis Fase — Tanpa Sekat 10/11/12)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.timeline_phases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phase_group TEXT NOT NULL CHECK (phase_group IN ('babak_awal', 'momen_puncak', 'garis_akhir')),
  phase_label TEXT NOT NULL,
  date_label TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  tags TEXT[] NOT NULL DEFAULT '{}',
  image_url TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_timeline_order ON public.timeline_phases (sort_order, created_at);

CREATE TRIGGER set_timeline_updated_at
  BEFORE UPDATE ON public.timeline_phases
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 4. GALLERY ITEMS (DriftWall Fullscreen — Tanpa Tab Filter)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.gallery_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tag TEXT NOT NULL,
  title TEXT NOT NULL,
  date_label TEXT NOT NULL,
  location TEXT NOT NULL,
  story TEXT NOT NULL,
  image_url TEXT NOT NULL,
  width INTEGER DEFAULT 1200,
  height INTEGER DEFAULT 800,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_gallery_order ON public.gallery_items (sort_order, created_at);

CREATE TRIGGER set_gallery_updated_at
  BEFORE UPDATE ON public.gallery_items
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 5. STUDENTS (Anggota Kelas — 100% Murid Only)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  absen_no INTEGER NOT NULL UNIQUE CHECK (absen_no > 0),
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'Anggota Kelas',
  nickname TEXT NOT NULL DEFAULT '',
  instagram TEXT NOT NULL DEFAULT '',
  quote TEXT NOT NULL DEFAULT '',
  formal_photo_url TEXT NOT NULL,
  candid_photo_url TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_students_order ON public.students (sort_order, absen_no);

CREATE TRIGGER set_students_updated_at
  BEFORE UPDATE ON public.students
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 6. WALL OF MEMORIES (Public Submission -> Pending Moderation)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.wall_memories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_name TEXT NOT NULL CHECK (char_length(author_name) BETWEEN 2 AND 60),
  category TEXT NOT NULL CHECK (category IN ('PERPISAHAN', 'INSIDE JOKE', 'HARAPAN')),
  message TEXT NOT NULL CHECK (char_length(message) BETWEEN 5 AND 320),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  row_group SMALLINT NOT NULL DEFAULT 1 CHECK (row_group IN (1, 2)),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ DEFAULT NULL
);

CREATE INDEX IF NOT EXISTS idx_wall_memories_status ON public.wall_memories (status, created_at DESC);

-- -----------------------------------------------------------------------------
-- 7. CLASS AWARDS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.class_awards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category TEXT NOT NULL,
  winner_name TEXT NOT NULL,
  reason TEXT NOT NULL,
  icon_name TEXT NOT NULL DEFAULT 'award',
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_awards_updated_at
  BEFORE UPDATE ON public.class_awards
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 8. ORG STRUCTURE (Pengurus Murid Only)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.org_structure (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role_title TEXT NOT NULL,
  member_name TEXT NOT NULL,
  duty TEXT NOT NULL,
  tier TEXT NOT NULL DEFAULT 'seksi' CHECK (tier IN ('inti', 'seksi')),
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_org_updated_at
  BEFORE UPDATE ON public.org_structure
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 9. SOUNDTRACK TRACKS (MP3/OGG Storage + Fallback Synth Freqs)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.soundtrack_tracks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  artist_credit TEXT NOT NULL,
  duration_label TEXT NOT NULL DEFAULT '03:30',
  audio_url TEXT DEFAULT NULL,
  cover_url TEXT DEFAULT NULL,
  fallback_freqs NUMERIC[] NOT NULL DEFAULT '{261.63, 329.63, 392.00, 493.88}',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_soundtrack_updated_at
  BEFORE UPDATE ON public.soundtrack_tracks
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 10. KAMUS KELAS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.kamus_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  term TEXT NOT NULL,
  category TEXT NOT NULL,
  definition TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_kamus_updated_at
  BEFORE UPDATE ON public.kamus_entries
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 11. TIME CAPSULES (Dengan Toggle Lock / Unlock)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.time_capsules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_name TEXT NOT NULL,
  target_year TEXT NOT NULL DEFAULT '2031',
  front_title TEXT NOT NULL,
  letter_content TEXT NOT NULL,
  is_locked BOOLEAN NOT NULL DEFAULT FALSE,
  unlock_at TIMESTAMPTZ DEFAULT '2031-05-20T09:00:00+07:00',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_capsule_updated_at
  BEFORE UPDATE ON public.time_capsules
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- =============================================================================
-- ROW LEVEL SECURITY (RLS)
-- =============================================================================
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.timeline_phases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wall_memories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.class_awards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.org_structure ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.soundtrack_tracks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kamus_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.time_capsules ENABLE ROW LEVEL SECURITY;

-- Admin Users: only admins can read their own record
CREATE POLICY "Admins read own row" ON public.admin_users
  FOR SELECT USING (auth.uid() = user_id);

-- Site Settings: public read, admin update
CREATE POLICY "Public read site_settings" ON public.site_settings
  FOR SELECT USING (TRUE);
CREATE POLICY "Admin manage site_settings" ON public.site_settings
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Content tables: public read published, admin full access
CREATE POLICY "Public read published timeline" ON public.timeline_phases
  FOR SELECT USING (is_published = TRUE OR public.is_admin());
CREATE POLICY "Admin manage timeline" ON public.timeline_phases
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Public read published gallery" ON public.gallery_items
  FOR SELECT USING (is_published = TRUE OR public.is_admin());
CREATE POLICY "Admin manage gallery" ON public.gallery_items
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Public read published students" ON public.students
  FOR SELECT USING (is_published = TRUE OR public.is_admin());
CREATE POLICY "Admin manage students" ON public.students
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Public read approved memories" ON public.wall_memories
  FOR SELECT USING (status = 'approved' OR public.is_admin());
CREATE POLICY "Public insert pending memory" ON public.wall_memories
  FOR INSERT WITH CHECK (status = 'pending');
CREATE POLICY "Admin manage memories" ON public.wall_memories
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin delete memories" ON public.wall_memories
  FOR DELETE USING (public.is_admin());

CREATE POLICY "Public read published awards" ON public.class_awards
  FOR SELECT USING (is_published = TRUE OR public.is_admin());
CREATE POLICY "Admin manage awards" ON public.class_awards
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Public read published org" ON public.org_structure
  FOR SELECT USING (is_published = TRUE OR public.is_admin());
CREATE POLICY "Admin manage org" ON public.org_structure
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Public read published soundtrack" ON public.soundtrack_tracks
  FOR SELECT USING (is_published = TRUE OR public.is_admin());
CREATE POLICY "Admin manage soundtrack" ON public.soundtrack_tracks
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Public read published kamus" ON public.kamus_entries
  FOR SELECT USING (is_published = TRUE OR public.is_admin());
CREATE POLICY "Admin manage kamus" ON public.kamus_entries
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Public read published capsules" ON public.time_capsules
  FOR SELECT USING (is_published = TRUE OR public.is_admin());
CREATE POLICY "Admin manage capsules" ON public.time_capsules
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- =============================================================================
-- SUPABASE STORAGE BUCKETS
-- =============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('class-media', 'class-media', TRUE, 5242880, ARRAY['image/webp', 'image/avif', 'image/png', 'image/jpeg']),
  ('class-audio', 'class-audio', TRUE, 12582912, ARRAY['audio/mpeg', 'audio/ogg', 'audio/mp4', 'audio/wav'])
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read class-media" ON storage.objects
  FOR SELECT USING (bucket_id IN ('class-media', 'class-audio'));

CREATE POLICY "Admin upload media & audio" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id IN ('class-media', 'class-audio') AND public.is_admin());

CREATE POLICY "Admin update media & audio" ON storage.objects
  FOR UPDATE USING (bucket_id IN ('class-media', 'class-audio') AND public.is_admin());

CREATE POLICY "Admin delete media & audio" ON storage.objects
  FOR DELETE USING (bucket_id IN ('class-media', 'class-audio') AND public.is_admin());
