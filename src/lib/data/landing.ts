import { createServerSupabase, isSupabaseServerConfigured } from "@/lib/supabase/server";
import { SEED_LANDING_DATA } from "@/lib/data/seed-data";
import type { LandingDataBundle } from "@/types/database";

export async function getLandingData(): Promise<LandingDataBundle> {
  if (!isSupabaseServerConfigured()) {
    return SEED_LANDING_DATA;
  }

  try {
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
      supabase
        .from("timeline_phases")
        .select("*")
        .eq("is_published", true)
        .order("sort_order", { ascending: true }),
      supabase
        .from("gallery_items")
        .select("*")
        .eq("is_published", true)
        .order("sort_order", { ascending: true }),
      supabase
        .from("students")
        .select("*")
        .eq("is_published", true)
        .order("sort_order", { ascending: true })
        .order("absen_no", { ascending: true }),
      supabase
        .from("wall_memories")
        .select("*")
        .eq("status", "approved")
        .order("created_at", { ascending: false }),
      supabase
        .from("class_awards")
        .select("*")
        .eq("is_published", true)
        .order("sort_order", { ascending: true }),
      supabase
        .from("org_structure")
        .select("*")
        .eq("is_published", true)
        .order("sort_order", { ascending: true }),
      supabase
        .from("soundtrack_tracks")
        .select("*")
        .eq("is_published", true)
        .order("sort_order", { ascending: true }),
      supabase
        .from("kamus_entries")
        .select("*")
        .eq("is_published", true)
        .order("sort_order", { ascending: true }),
      supabase
        .from("time_capsules")
        .select("*")
        .eq("is_published", true)
        .order("sort_order", { ascending: true }),
    ]);

    return {
      source: "supabase",
      settings: settingsRes.data ?? SEED_LANDING_DATA.settings,
      timeline:
        timelineRes.data && timelineRes.data.length > 0
          ? timelineRes.data
          : SEED_LANDING_DATA.timeline,
      gallery:
        galleryRes.data && galleryRes.data.length > 0
          ? galleryRes.data
          : SEED_LANDING_DATA.gallery,
      students:
        studentsRes.data && studentsRes.data.length > 0
          ? studentsRes.data
          : SEED_LANDING_DATA.students,
      memories:
        memoriesRes.data && memoriesRes.data.length > 0
          ? memoriesRes.data
          : SEED_LANDING_DATA.memories,
      awards:
        awardsRes.data && awardsRes.data.length > 0
          ? awardsRes.data
          : SEED_LANDING_DATA.awards,
      structure:
        structureRes.data && structureRes.data.length > 0
          ? structureRes.data
          : SEED_LANDING_DATA.structure,
      soundtrack:
        soundtrackRes.data && soundtrackRes.data.length > 0
          ? soundtrackRes.data
          : SEED_LANDING_DATA.soundtrack,
      kamus:
        kamusRes.data && kamusRes.data.length > 0
          ? kamusRes.data
          : SEED_LANDING_DATA.kamus,
      capsules:
        capsulesRes.data && capsulesRes.data.length > 0
          ? capsulesRes.data
          : SEED_LANDING_DATA.capsules,
    };
  } catch {
    return SEED_LANDING_DATA;
  }
}
