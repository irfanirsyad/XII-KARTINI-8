export type PhaseGroup = "babak_awal" | "momen_puncak" | "garis_akhir";
export type MemoryCategory = "PERPISAHAN" | "INSIDE JOKE" | "HARAPAN";
export type MemoryStatus = "pending" | "approved" | "rejected";
export type OrgTier = "inti" | "seksi";

export interface SiteSettings {
  id: number;
  class_name: string;
  cohort_label: string;
  hero_tagline: string;
  hero_bg_url: string;
  hero_cutout_url: string | null;
  manifesto_text: string;
  reunion_at: string;
  raw_archive_url: string | null;
  footer_quote: string;
  footer_note: string;
  total_students_override: number | null;
  total_moments_label: string;
  preloader_enabled?: boolean;
  preloader_top_label?: string;
  preloader_center_label?: string;
  preloader_bottom_label?: string;
  preloader_phrases?: string[];
  updated_at?: string;
}

export interface TimelinePhase {
  id: string;
  phase_group: PhaseGroup;
  phase_label: string;
  date_label: string;
  title: string;
  description: string;
  tags: string[];
  image_url: string;
  sort_order: number;
  is_published: boolean;
}

export interface GalleryItem {
  id: string;
  tag: string;
  title: string;
  date_label: string;
  location: string;
  story: string;
  image_url: string;
  width: number;
  height: number;
  sort_order: number;
  is_published: boolean;
}

export interface Student {
  id: string;
  absen_no: number;
  name: string;
  role: string;
  nickname: string;
  instagram: string;
  quote: string;
  formal_photo_url: string;
  candid_photo_url: string;
  sort_order: number;
  is_published: boolean;
}

export interface WallMemory {
  id: string;
  author_name: string;
  category: MemoryCategory;
  message: string;
  status: MemoryStatus;
  row_group: 1 | 2;
  created_at: string;
  reviewed_at: string | null;
}

export interface ClassAward {
  id: string;
  category: string;
  winner_name: string;
  reason: string;
  icon_name: string;
  is_featured: boolean;
  sort_order: number;
  is_published: boolean;
}

export interface OrgMember {
  id: string;
  role_title: string;
  member_name: string;
  duty: string;
  tier: OrgTier;
  sort_order: number;
  is_published: boolean;
}

export interface SoundtrackTrack {
  id: string;
  title: string;
  artist_credit: string;
  duration_label: string;
  audio_url: string | null;
  cover_url: string | null;
  fallback_freqs: number[];
  sort_order: number;
  is_published: boolean;
}

export interface KamusEntry {
  id: string;
  term: string;
  category: string;
  definition: string;
  sort_order: number;
  is_published: boolean;
}

export interface TimeCapsule {
  id: string;
  author_name: string;
  target_year: string;
  front_title: string;
  letter_content: string;
  is_locked: boolean;
  unlock_at: string | null;
  sort_order: number;
  is_published: boolean;
}

export interface LandingDataBundle {
  source: "supabase" | "seed";
  settings: SiteSettings;
  timeline: TimelinePhase[];
  gallery: GalleryItem[];
  students: Student[];
  memories: WallMemory[];
  awards: ClassAward[];
  structure: OrgMember[];
  soundtrack: SoundtrackTrack[];
  kamus: KamusEntry[];
  capsules: TimeCapsule[];
}
