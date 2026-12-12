import React from "react";
import { getAdminBundle } from "@/lib/data/admin";
import { StudentManager } from "@/components/admin/StudentManager";

export default async function AdminStudentsPage() {
  const data = await getAdminBundle();
  return <StudentManager initial={data.students} />;
}
