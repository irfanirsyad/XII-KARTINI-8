import React from "react";
import { getAdminBundle } from "@/lib/data/admin";
import { GenericSortableCrud } from "@/components/admin/GenericSortableCrud";

export default async function AdminStructurePage() {
  const data = await getAdminBundle();
  return (
    <GenericSortableCrud
      table="org_structure"
      heading="Struktur Pengurus Kelas"
      description="100% pengurus murid (Pengurus Inti & Seksi Bidang). Tanpa wali kelas atau guru."
      titleKey="member_name"
      subtitleKey="role_title"
      initial={data.structure as unknown as { id: string; [key: string]: unknown }[]}
      defaults={{
        role_title: "",
        member_name: "",
        duty: "",
        tier: "seksi",
      }}
      fields={[
        { key: "role_title", label: "Jabatan", required: true },
        { key: "member_name", label: "Nama Murid", required: true },
        {
          key: "tier",
          label: "Tingkatan",
          type: "select",
          options: [
            { value: "inti", label: "Pengurus Inti" },
            { value: "seksi", label: "Seksi Bidang" },
          ],
        },
        { key: "duty", label: "Tugas & Tanggung Jawab", type: "textarea", required: true },
      ]}
    />
  );
}
