import React from "react";
import { getAdminBundle } from "@/lib/data/admin";
import { GenericSortableCrud } from "@/components/admin/GenericSortableCrud";

export default async function AdminCapsulePage() {
  const data = await getAdminBundle();
  return (
    <GenericSortableCrud
      table="time_capsules"
      heading="Time Capsule"
      description="Kelola surat masa depan untuk reuni. Gunakan tombol gembok di kanan untuk menyegel atau membuka surat."
      titleKey="front_title"
      subtitleKey="author_name"
      enableCapsuleLock
      initial={data.capsules as unknown as { id: string; [key: string]: unknown }[]}
      defaults={{
        author_name: "",
        target_year: "2031",
        front_title: "",
        letter_content: "",
        is_locked: false,
      }}
      fields={[
        { key: "author_name", label: "Pengirim", required: true },
        { key: "target_year", label: "Tahun Target (mis. 2031)", required: true },
        { key: "front_title", label: "Judul Sampul", required: true },
        { key: "is_locked", label: "Segel surat (terkunci sampai reuni)", type: "checkbox" },
        { key: "letter_content", label: "Isi Surat", type: "textarea", required: true },
      ]}
    />
  );
}
