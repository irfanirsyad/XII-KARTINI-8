"use server";

import { createServerSupabase, isSupabaseServerConfigured } from "@/lib/supabase/server";
import { publicMemorySchema } from "@/lib/validators/schemas";

export interface PublicActionResult {
  ok: boolean;
  message: string;
}

export async function submitMemoryNote(input: {
  author_name: string;
  category: "PERPISAHAN" | "INSIDE JOKE" | "HARAPAN";
  message: string;
  website?: string;
}): Promise<PublicActionResult> {
  const parsed = publicMemorySchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Data pesan tidak valid.",
    };
  }

  if (parsed.data.website && parsed.data.website.length > 0) {
    return { ok: true, message: "Pesan terkirim untuk ditinjau pengurus." };
  }

  if (!isSupabaseServerConfigured()) {
    return {
      ok: true,
      message:
        "Mode demo lokal: pesan ditampilkan sementara. Hubungkan Supabase agar tersimpan permanen & dimoderasi pengurus.",
    };
  }

  const supabase = await createServerSupabase();
  const rowGroup = Math.random() > 0.5 ? 1 : 2;

  const { error } = await supabase.from("wall_memories").insert({
    author_name: parsed.data.author_name,
    category: parsed.data.category,
    message: parsed.data.message,
    status: "pending",
    row_group: rowGroup,
  });

  if (error) {
    return {
      ok: false,
      message: "Gagal mengirim pesan. Coba beberapa saat lagi.",
    };
  }

  return {
    ok: true,
    message: "Pesan terkirim dan menunggu persetujuan pengurus kelas.",
  };
}
