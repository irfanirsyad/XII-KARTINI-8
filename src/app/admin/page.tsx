import React from "react";
import Link from "next/link";
import { getAdminBundle } from "@/lib/data/admin";

export default async function AdminOverviewPage() {
  const data = await getAdminBundle();
  const approvedMemories = data.memories.filter((m) => m.status === "approved").length;

  const stats = [
    {
      label: "Murid Terdaftar",
      value: `${data.students.length} / ${data.settings.total_students_override ?? 36}`,
      href: "/admin/students",
    },
    {
      label: "Foto Galeri DriftWall",
      value: String(data.gallery.length),
      href: "/admin/gallery",
    },
    {
      label: "Pesan Menunggu Moderasi",
      value: String(data.pendingMemoriesCount),
      highlight: data.pendingMemoriesCount > 0,
      href: "/admin/memories",
    },
    {
      label: "Pesan Tayang di Wall",
      value: String(approvedMemories),
      href: "/admin/memories",
    },
  ];

  const quickLinks = [
    { href: "/admin/settings", title: "Pengaturan Situs & Hero", desc: "Ubah nama kelas, foto cutout Hero, manifesto, dan tanggal reuni." },
    { href: "/admin/students", title: "Bulk Import 36 Murid", desc: "Impor CSV/JSON atau kelola foto formal & candid tiap murid." },
    { href: "/admin/gallery", title: "Multi-Upload Galeri WebP", desc: "Unggah banyak foto sekaligus dengan kompresi WebP & drag-and-drop." },
    { href: "/admin/memories", title: "Moderasi Wall of Memories", desc: "Setujui atau tolak pesan kenangan yang dikirim oleh teman sekelas." },
    { href: "/admin/soundtrack", title: "Class Soundtrack", desc: "Unggah MP3/OGG ke Supabase Storage atau atur urutan playlist." },
    { href: "/admin/capsule", title: "Time Capsule Reuni", desc: "Kelola surat masa depan serta buka/segel kunci surat." },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Ringkasan Arsip</h1>
        <p className="text-sm text-text-secondary">
          {data.settings.class_name} · {data.settings.cohort_label}
        </p>
      </div>

      {/* 4 Compact Stat Cards (Numbers Only — Unslop Dashboard Discipline) */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="rounded-2xl border border-[var(--admin-border)] bg-[var(--admin-card)] p-5 transition-colors hover:border-accent-solid/50"
          >
            <p className="text-xs text-text-muted">{s.label}</p>
            <p
              className={`tabular mt-2 font-mono text-2xl font-medium ${
                s.highlight ? "text-accent-solid" : "text-text-primary"
              }`}
            >
              {s.value}
            </p>
          </Link>
        ))}
      </div>

      {/* Quick Modules */}
      <div className="space-y-3">
        <h2 className="text-sm font-medium text-text-primary">Modul Konten</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {quickLinks.map((q) => (
            <Link
              key={q.href}
              href={q.href}
              className="rounded-2xl border border-[var(--admin-border)] bg-[var(--admin-card)] p-5 transition-colors hover:border-accent-solid/50"
            >
              <p className="text-sm font-medium text-text-primary">{q.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-text-secondary">{q.desc}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
