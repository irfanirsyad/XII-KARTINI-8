import { createServerSupabase, isSupabaseServerConfigured } from "@/lib/supabase/server";
import { SEED_LANDING_DATA } from "@/lib/data/seed-data";
import type { LandingDataBundle } from "@/types/database";

const LEGACY_DEAD_UNSPLASH = "photo-1523050854058-8df90110c9f1";
const VERIFIED_UNSPLASH = "photo-1523580494863-6f3031224c94";

function fixUrl(url: string): string {
  return url.includes(LEGACY_DEAD_UNSPLASH)
    ? url.replaceAll(LEGACY_DEAD_UNSPLASH, VERIFIED_UNSPLASH)
    : url;
}

export interface AdminDashboardBundle extends LandingDataBundle {
  configured: boolean;
  pendingMemoriesCount: number;
}

export async function getAdminBundle(): Promise<AdminDashboardBundle> {
  if (!isSupabaseServerConfigured()) {
    return {
      ...SEED_LANDING_DATA,
      configured: false,
      pendingMemoriesCount: 0,
    };
  }

  const supabase = await createServerSupabase();

  const [
    settingsRes,
    timelineRes,
    galleryRes,
    studentsRes,
    memoriesRes,
    awardsRes,
    structureRes,
    soundtrackRes,
    kamusRes,
    capsulesRes,
  ] = await Promise.all([
    supabase.from("site_settings").select("*").eq("id", 1).maybeSingle(),
    supabase.from("timeline_phases").select("*").order("sort_order", { ascending: true }),
    supabase.from("gallery_items").select("*").order("sort_order", { ascending: true }),
    supabase
      .from("students")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("absen_no", { ascending: true }),
    supabase.from("wall_memories").select("*").order("created_at", { ascending: false }),
    supabase.from("class_awards").select("*").order("sort_order", { ascending: true }),
    supabase.from("org_structure").select("*").order("sort_order", { ascending: true }),
    supabase.from("soundtrack_tracks").select("*").order("sort_order", { ascending: true }),
    supabase.from("kamus_entries").select("*").order("sort_order", { ascending: true }),
    supabase.from("time_capsules").select("*").order("sort_order", { ascending: true }),
  ]);

  const memories = memoriesRes.data ?? [];
  const pendingMemoriesCount = memories.filter((m) => m.status === "pending").length;

  const rawSettings = settingsRes.data ?? SEED_LANDING_DATA.settings;

  return {
    source: "supabase",
    configured: true,
    pendingMemoriesCount,
    settings: { ...rawSettings, hero_bg_url: fixUrl(rawSettings.hero_bg_url) },
    timeline: (timelineRes.data ?? []).map((t) => ({ ...t, image_url: fixUrl(t.image_url) })),
    gallery: (galleryRes.data ?? []).map((g) => ({ ...g, image_url: fixUrl(g.image_url) })),
    students: studentsRes.data ?? [],
    memories,
    awards: awardsRes.data ?? [],
    structure: structureRes.data ?? [],
    soundtrack: soundtrackRes.data ?? [],
    kamus: kamusRes.data ?? [],
    capsules: capsulesRes.data ?? [],
  };
}
