import { createPublicSupabase, isPublicSupabaseConfigured } from "@/lib/supabase/public";
import { SEED_LANDING_DATA } from "@/lib/data/seed-data";
import type { LandingDataBundle } from "@/types/database";

const LEGACY_DEAD_UNSPLASH = "photo-1523050854058-8df90110c9f1";
const VERIFIED_UNSPLASH = "photo-1523580494863-6f3031224c94";

function fixUrl(url: string): string {
  return url.includes(LEGACY_DEAD_UNSPLASH)
    ? url.replaceAll(LEGACY_DEAD_UNSPLASH, VERIFIED_UNSPLASH)
    : url;
}

export async function getLandingData(): Promise<LandingDataBundle> {
  if (!isPublicSupabaseConfigured()) {
    return SEED_LANDING_DATA;
  }

  try {
    const supabase = createPublicSupabase();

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

    const rawSettings = settingsRes.data ?? SEED_LANDING_DATA.settings;
    const settings = {
      ...rawSettings,
      hero_bg_url: fixUrl(rawSettings.hero_bg_url),
    };
    const timeline = (
      timelineRes.data && timelineRes.data.length > 0
        ? timelineRes.data
        : SEED_LANDING_DATA.timeline
    ).map((t) => ({ ...t, image_url: fixUrl(t.image_url) }));
    const gallery = (
      galleryRes.data && galleryRes.data.length > 0
        ? galleryRes.data
        : SEED_LANDING_DATA.gallery
    ).map((g) => ({ ...g, image_url: fixUrl(g.image_url) }));

    return {
      source: "supabase",
      settings,
      timeline,
      gallery,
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
