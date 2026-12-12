import React from "react";
import { getAdminBundle } from "@/lib/data/admin";
import { MemoryModerator } from "@/components/admin/MemoryModerator";

export default async function AdminMemoriesPage() {
  const data = await getAdminBundle();
  return <MemoryModerator initial={data.memories} />;
}
