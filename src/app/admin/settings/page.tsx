import React from "react";
import { getAdminBundle } from "@/lib/data/admin";
import { SettingsForm } from "@/components/admin/SettingsForm";

export default async function AdminSettingsPage() {
  const data = await getAdminBundle();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Pengaturan Situs</h1>
        <p className="text-sm text-text-secondary">
          Identitas kelas, foto cutout Hero, manifesto, dan hitung mundur reuni.
        </p>
      </div>
      <SettingsForm initial={data.settings} />
    </div>
  );
}
