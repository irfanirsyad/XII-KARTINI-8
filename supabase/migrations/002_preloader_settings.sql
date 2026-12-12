-- =============================================================================
-- Migration 002: Preloader (Curved Liquid Wipe) Configuration in site_settings
-- Jalankan di Supabase SQL Editor setelah 001_initial_schema.sql
-- =============================================================================

ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS preloader_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS preloader_top_label TEXT NOT NULL DEFAULT 'ARSIP KENANGAN',
  ADD COLUMN IF NOT EXISTS preloader_center_label TEXT NOT NULL DEFAULT 'MEMUAT RUANG CERITA',
  ADD COLUMN IF NOT EXISTS preloader_bottom_label TEXT NOT NULL DEFAULT 'MENYIAPKAN BINGKAI HERO',
  ADD COLUMN IF NOT EXISTS preloader_phrases TEXT[] NOT NULL DEFAULT ARRAY[
    '36 Murid.',
    '120+ Momen.',
    '1 Keluarga.',
    'XII Kartini 8.'
  ];
