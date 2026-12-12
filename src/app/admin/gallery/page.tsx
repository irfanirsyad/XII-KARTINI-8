import React from "react";
import { getAdminBundle } from "@/lib/data/admin";
import { GalleryManager } from "@/components/admin/GalleryManager";

export default async function AdminGalleryPage() {
  const data = await getAdminBundle();
  return <GalleryManager initial={data.gallery} />;
}
