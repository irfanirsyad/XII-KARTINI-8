import React from "react";
import { getAdminBundle } from "@/lib/data/admin";
import { GenericSortableCrud } from "@/components/admin/GenericSortableCrud";

export default async function AdminAwardsPage() {
  const data = await getAdminBundle();
  return (
    <GenericSortableCrud
      table="class_awards"
      heading="Class Awards"
      description="Nominasi ter-ikonik kelas. Tandai Featured untuk menampilkannya sebagai kartu sorotan Bento lebar."
      titleKey="winner_name"
      subtitleKey="category"
      initial={data.awards as unknown as { id: string; [key: string]: unknown }[]}
      defaults={{
        category: "",
        winner_name: "",
        reason: "",
        icon_name: "award",
        is_featured: false,
      }}
      fields={[
        { key: "category", label: "Kategori", required: true },
        { key: "winner_name", label: "Pemenang", required: true },
        { key: "icon_name", label: "Nama Ikon Lucide (shield, zap, laugh, heart, camera)" },
        { key: "is_featured", label: "Kartu Sorotan (Featured Bento)", type: "checkbox" },
        { key: "reason", label: "Alasan Nominasi", type: "textarea", required: true },
      ]}
    />
  );
}
