import { createServerSupabase, isSupabaseServerConfigured } from "@/lib/supabase/server";
import { SEED_LANDING_DATA } from "@/lib/data/seed-data";
import type { LandingDataBundle } from "@/types/database";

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

  return {
    source: "supabase",
    configured: true,
    pendingMemoriesCount,
    settings: settingsRes.data ?? SEED_LANDING_DATA.settings,
    timeline: timelineRes.data ?? [],
    gallery: galleryRes.data ?? [],
    students: studentsRes.data ?? [],
    memories,
    awards: awardsRes.data ?? [],
    structure: structureRes.data ?? [],
    soundtrack: soundtrackRes.data ?? [],
    kamus: kamusRes.data ?? [],
    capsules: capsulesRes.data ?? [],
  };
}
