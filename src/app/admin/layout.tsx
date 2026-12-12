import React from "react";
import { redirect } from "next/navigation";
import { createServerSupabase, isSupabaseServerConfigured } from "@/lib/supabase/server";
import { getAdminBundle } from "@/lib/data/admin";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (isSupabaseServerConfigured()) {
    const supabase = await createServerSupabase();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      redirect("/login");
    }
  }

  const bundle = await getAdminBundle();

  return (
    <AdminShell pendingCount={bundle.pendingMemoriesCount} configured={bundle.configured}>
      {children}
    </AdminShell>
  );
}
