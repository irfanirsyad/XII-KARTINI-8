"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabase, isSupabaseServerConfigured } from "@/lib/supabase/server";
import {
  siteSettingsSchema,
  studentSchema,
  timelineSchema,
  gallerySchema,
  awardSchema,
  orgSchema,
  soundtrackSchema,
  kamusSchema,
  capsuleSchema,
} from "@/lib/validators/schemas";

export interface AdminActionResult<T = undefined> {
  ok: boolean;
  message: string;
  data?: T;
}

async function requireAdmin() {
  if (!isSupabaseServerConfigured()) {
    return {
      ok: false as const,
      message: "Supabase belum dikonfigurasi di .env.local.",
    };
  }

  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false as const, message: "Sesi berakhir. Silakan login kembali." };
  }

  const { data: adminRow } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!adminRow) {
    return { ok: false as const, message: "Akun ini tidak memiliki izin pengurus kelas." };
  }

  return { ok: true as const, supabase, user };
}

export async function revalidateLandingCache(): Promise<AdminActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { ok: false, message: auth.message };
  revalidatePath("/");
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Cache landing page berhasil disinkronkan." };
}

export async function updateSiteSettings(raw: unknown): Promise<AdminActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { ok: false, message: auth.message };

  const parsed = siteSettingsSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Input tidak valid." };
  }

  const { error } = await auth.supabase.from("site_settings").upsert({
    id: 1,
    ...parsed.data,
    hero_cutout_url: parsed.data.hero_cutout_url || null,
    raw_archive_url: parsed.data.raw_archive_url || "#galeri",
  });

  if (error) return { ok: false, message: error.message };
  revalidatePath("/");
  revalidatePath("/admin/settings");
  return { ok: true, message: "Pengaturan situs berhasil disimpan." };
}

type AllowedTable =
  | "timeline_phases"
  | "gallery_items"
  | "students"
  | "class_awards"
  | "org_structure"
  | "soundtrack_tracks"
  | "kamus_entries"
  | "time_capsules";

const SCHEMAS = {
  timeline_phases: timelineSchema,
  gallery_items: gallerySchema,
  students: studentSchema,
  class_awards: awardSchema,
  org_structure: orgSchema,
  soundtrack_tracks: soundtrackSchema,
  kamus_entries: kamusSchema,
  time_capsules: capsuleSchema,
} as const;

export async function upsertEntity(
  table: AllowedTable,
  raw: unknown
): Promise<AdminActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { ok: false, message: auth.message };

  const parsed = SCHEMAS[table].safeParse(raw);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Input tidak valid." };
  }

  const payload = { ...parsed.data } as Record<string, unknown>;
  if (!payload.id) delete payload.id;

  const { error } = await auth.supabase.from(table).upsert(payload);
  if (error) return { ok: false, message: error.message };

  revalidatePath("/");
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Data berhasil disimpan." };
}

export async function deleteEntity(
  table: AllowedTable | "wall_memories",
  id: string
): Promise<AdminActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { ok: false, message: auth.message };

  const { error } = await auth.supabase.from(table).delete().eq("id", id);
  if (error) return { ok: false, message: error.message };

  revalidatePath("/");
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Data berhasil dihapus." };
}

export async function reorderEntities(
  table: AllowedTable,
  orderedIds: string[]
): Promise<AdminActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { ok: false, message: auth.message };

  const updates = orderedIds.map((id, idx) =>
    auth.supabase.from(table).update({ sort_order: idx + 1 }).eq("id", id)
  );
  const results = await Promise.all(updates);
  const failed = results.find((r) => r.error);
  if (failed?.error) return { ok: false, message: failed.error.message };

  revalidatePath("/");
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Urutan berhasil diperbarui." };
}

export async function bulkImportStudents(
  rows: unknown[]
): Promise<AdminActionResult<{ imported: number }>> {
  const auth = await requireAdmin();
  if (!auth.ok) return { ok: false, message: auth.message };

  const validRows = [];
  for (let i = 0; i < rows.length; i++) {
    const parsed = studentSchema.safeParse(rows[i]);
    if (!parsed.success) {
      return {
        ok: false,
        message: `Baris ${i + 1}: ${parsed.error.issues[0]?.message ?? "format tidak valid"}`,
      };
    }
    const item = { ...parsed.data };
    delete item.id;
    validRows.push(item);
  }

  const { error } = await auth.supabase
    .from("students")
    .upsert(validRows, { onConflict: "absen_no" });

  if (error) return { ok: false, message: error.message };

  revalidatePath("/");
  revalidatePath("/admin/students");
  return {
    ok: true,
    message: `${validRows.length} data murid berhasil diimpor.`,
    data: { imported: validRows.length },
  };
}

export async function moderateMemory(
  id: string,
  status: "approved" | "rejected" | "pending",
  rowGroup?: 1 | 2
): Promise<AdminActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { ok: false, message: auth.message };

  const updatePayload: Record<string, unknown> = {
    status,
    reviewed_at: new Date().toISOString(),
  };
  if (rowGroup) updatePayload.row_group = rowGroup;

  const { error } = await auth.supabase
    .from("wall_memories")
    .update(updatePayload)
    .eq("id", id);

  if (error) return { ok: false, message: error.message };

  revalidatePath("/");
  revalidatePath("/admin/memories");
  return { ok: true, message: `Status pesan diperbarui ke ${status}.` };
}

export async function toggleCapsuleLock(
  id: string,
  isLocked: boolean
): Promise<AdminActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { ok: false, message: auth.message };

  const { error } = await auth.supabase
    .from("time_capsules")
    .update({ is_locked: isLocked })
    .eq("id", id);

  if (error) return { ok: false, message: error.message };

  revalidatePath("/");
  revalidatePath("/admin/capsule");
  return {
    ok: true,
    message: isLocked ? "Surat disegel kembali." : "Surat dibuka untuk dibaca.",
  };
}
