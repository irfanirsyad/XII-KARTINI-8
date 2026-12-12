import React from "react";
import { getAdminBundle } from "@/lib/data/admin";
import { GenericSortableCrud } from "@/components/admin/GenericSortableCrud";

export default async function AdminTimelinePage() {
  const data = await getAdminBundle();
  return (
    <GenericSortableCrud
      table="timeline_phases"
      heading="Timeline Perjalanan"
      description="Alur berbasis fase (Babak Awal, Momen Puncak, Garis Akhir — tanpa sekat Kelas 10/11/12). Seret untuk mengubah urutan."
      titleKey="title"
      subtitleKey="phase_label"
      initial={data.timeline as unknown as { id: string; [key: string]: unknown }[]}
      defaults={{
        phase_group: "momen_puncak",
        phase_label: "Momen Puncak · Solidaritas",
        date_label: "Agustus 2024",
        title: "",
        description: "",
        tags: [],
        image_url: "",
      }}
      fields={[
        {
          key: "phase_group",
          label: "Kelompok Fase",
          type: "select",
          options: [
            { value: "babak_awal", label: "Babak Awal" },
            { value: "momen_puncak", label: "Momen Puncak" },
            { value: "garis_akhir", label: "Garis Akhir" },
          ],
        },
        { key: "phase_label", label: "Label Fase", required: true },
        { key: "date_label", label: "Tanggal / Bulan", required: true },
        { key: "title", label: "Judul Cerita", required: true },
        { key: "tags", label: "Tag (pisahkan dengan koma)", type: "tags" },
        { key: "image_url", label: "URL Foto", type: "image", required: true },
        { key: "description", label: "Deskripsi Cerita", type: "textarea", required: true },
      ]}
    />
  );
}
