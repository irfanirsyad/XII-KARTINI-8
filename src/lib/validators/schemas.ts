import { z } from "zod";

export const publicMemorySchema = z.object({
  author_name: z.string().trim().min(2, "Nama minimal 2 karakter").max(60, "Nama maksimal 60 karakter"),
  category: z.enum(["PERPISAHAN", "INSIDE JOKE", "HARAPAN"]),
  message: z.string().trim().min(5, "Pesan minimal 5 karakter").max(320, "Pesan maksimal 320 karakter"),
  website: z.string().max(0, "Invalid submission").optional().default(""),
});

export const siteSettingsSchema = z.object({
  class_name: z.string().trim().min(2).max(60),
  cohort_label: z.string().trim().min(2).max(40),
  hero_tagline: z.string().trim().min(5).max(180),
  hero_bg_url: z.string().url("URL background tidak valid"),
  hero_cutout_url: z.string().url("URL cutout tidak valid").nullable().or(z.literal("")),
  manifesto_text: z.string().trim().min(20).max(600),
  reunion_at: z.string().min(8),
  raw_archive_url: z.string().trim().max(300).nullable().or(z.literal("")),
  footer_quote: z.string().trim().min(4).max(160),
  footer_note: z.string().trim().min(4).max(240),
  total_students_override: z.coerce.number().int().min(1).max(200),
  total_moments_label: z.string().trim().min(1).max(20),
  preloader_enabled: z.boolean().optional().default(true),
  preloader_top_label: z.string().trim().min(1).max(60).optional().default("ARSIP KENANGAN"),
  preloader_center_label: z.string().trim().min(1).max(80).optional().default("MEMUAT RUANG CERITA"),
  preloader_bottom_label: z.string().trim().min(1).max(80).optional().default("MENYIAPKAN BINGKAI HERO"),
  preloader_phrases: z
    .array(z.string().trim().min(1).max(60))
    .min(1)
    .max(6)
    .optional()
    .default(["36 Murid.", "120+ Momen.", "1 Keluarga.", "XII Kartini 8."]),
});

export const studentSchema = z.object({
  id: z.string().uuid().optional(),
  absen_no: z.coerce.number().int().min(1).max(100),
  name: z.string().trim().min(2).max(80),
  role: z.string().trim().min(2).max(60),
  nickname: z.string().trim().max(60).default(""),
  instagram: z.string().trim().max(60).default(""),
  quote: z.string().trim().max(220).default(""),
  formal_photo_url: z.string().url("URL foto formal tidak valid"),
  candid_photo_url: z.string().url("URL foto candid tidak valid"),
  sort_order: z.coerce.number().int().default(0),
  is_published: z.boolean().default(true),
});

export const timelineSchema = z.object({
  id: z.string().uuid().optional(),
  phase_group: z.enum(["babak_awal", "momen_puncak", "garis_akhir"]),
  phase_label: z.string().trim().min(2).max(80),
  date_label: z.string().trim().min(2).max(40),
  title: z.string().trim().min(2).max(100),
  description: z.string().trim().min(5).max(400),
  tags: z.array(z.string().trim().min(1)).default([]),
  image_url: z.string().url("URL gambar tidak valid"),
  sort_order: z.coerce.number().int().default(0),
  is_published: z.boolean().default(true),
});

export const gallerySchema = z.object({
  id: z.string().uuid().optional(),
  tag: z.string().trim().min(2).max(40),
  title: z.string().trim().min(2).max(100),
  date_label: z.string().trim().min(2).max(40),
  location: z.string().trim().min(2).max(80),
  story: z.string().trim().min(2).max(320),
  image_url: z.string().url("URL gambar tidak valid"),
  width: z.coerce.number().int().default(1200),
  height: z.coerce.number().int().default(800),
  sort_order: z.coerce.number().int().default(0),
  is_published: z.boolean().default(true),
});

export const awardSchema = z.object({
  id: z.string().uuid().optional(),
  category: z.string().trim().min(2).max(60),
  winner_name: z.string().trim().min(2).max(80),
  reason: z.string().trim().min(5).max(240),
  icon_name: z.string().trim().default("award"),
  is_featured: z.boolean().default(false),
  sort_order: z.coerce.number().int().default(0),
  is_published: z.boolean().default(true),
});

export const orgSchema = z.object({
  id: z.string().uuid().optional(),
  role_title: z.string().trim().min(2).max(60),
  member_name: z.string().trim().min(2).max(80),
  duty: z.string().trim().min(2).max(180),
  tier: z.enum(["inti", "seksi"]),
  sort_order: z.coerce.number().int().default(0),
  is_published: z.boolean().default(true),
});

export const soundtrackSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(2).max(100),
  artist_credit: z.string().trim().min(2).max(100),
  duration_label: z.string().trim().min(3).max(12),
  audio_url: z.string().url().nullable().or(z.literal("")),
  cover_url: z.string().url().nullable().or(z.literal("")),
  sort_order: z.coerce.number().int().default(0),
  is_published: z.boolean().default(true),
});

export const kamusSchema = z.object({
  id: z.string().uuid().optional(),
  term: z.string().trim().min(1).max(60),
  category: z.string().trim().min(2).max(40),
  definition: z.string().trim().min(5).max(280),
  sort_order: z.coerce.number().int().default(0),
  is_published: z.boolean().default(true),
});

export const capsuleSchema = z.object({
  id: z.string().uuid().optional(),
  author_name: z.string().trim().min(2).max(60),
  target_year: z.string().trim().min(4).max(10),
  front_title: z.string().trim().min(2).max(100),
  letter_content: z.string().trim().min(5).max(600),
  is_locked: z.boolean().default(false),
  sort_order: z.coerce.number().int().default(0),
  is_published: z.boolean().default(true),
});
