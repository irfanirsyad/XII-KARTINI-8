import React from "react";
import { getAdminBundle } from "@/lib/data/admin";
import { GenericSortableCrud } from "@/components/admin/GenericSortableCrud";

export default async function AdminKamusPage() {
  const data = await getAdminBundle();
  return (
    <GenericSortableCrud
      table="kamus_entries"
      heading="Kamus Kelas"
      description="Glosarium inside jokes dan istilah khas XII Kartini 8."
      titleKey="term"
      subtitleKey="category"
      initial={data.kamus as unknown as { id: string; [key: string]: unknown }[]}
      defaults={{
        term: "",
        category: "Seruan",
        definition: "",
      }}
      fields={[
        { key: "term", label: "Istilah", required: true },
        { key: "category", label: "Kategori (Seruan, Mitos, Lokasi, Ritual)", required: true },
        { key: "definition", label: "Definisi", type: "textarea", required: true },
      ]}
    />
  );
}
