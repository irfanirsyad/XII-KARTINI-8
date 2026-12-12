import React from "react";
import { getAdminBundle } from "@/lib/data/admin";
import { GenericSortableCrud } from "@/components/admin/GenericSortableCrud";

export default async function AdminSoundtrackPage() {
  const data = await getAdminBundle();
  return (
    <GenericSortableCrud
      table="soundtrack_tracks"
      heading="Class Soundtrack"
      description="Unggah file audio MP3/OGG ke Supabase Storage. Jika kosong, pemutar memakai fallback Web Audio Lo-Fi Synth."
      titleKey="title"
      subtitleKey="artist_credit"
      initial={data.soundtrack as unknown as { id: string; [key: string]: unknown }[]}
      defaults={{
        title: "",
        artist_credit: "",
        duration_label: "03:30",
        audio_url: "",
        cover_url: "",
      }}
      fields={[
        { key: "title", label: "Judul Lagu", required: true },
        { key: "artist_credit", label: "Keterangan / Pemilih", required: true },
        { key: "duration_label", label: "Durasi (mis. 03:45)", required: true },
        { key: "audio_url", label: "URL Audio (MP3/OGG)", type: "audio" },
        { key: "cover_url", label: "URL Cover Album (opsional)", type: "image" },
      ]}
    />
  );
}
