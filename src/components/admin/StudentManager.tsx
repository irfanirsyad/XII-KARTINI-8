"use client";

import React, { useMemo, useState, useTransition } from "react";
import { Plus, Upload, Download, Trash2, Edit3, Check, X, Search } from "lucide-react";
import type { Student } from "@/types/database";
import { upsertEntity, deleteEntity, bulkImportStudents } from "@/lib/actions/admin";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { AdminPagination } from "@/components/admin/AdminPagination";

const STUDENTS_PER_PAGE = 12;

const EMPTY_STUDENT = {
  absen_no: 1,
  name: "",
  role: "Anggota Kelas",
  nickname: "",
  instagram: "",
  quote: "",
  formal_photo_url:
    "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=500&q=80",
  candid_photo_url:
    "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=500&q=80",
  sort_order: 0,
  is_published: true,
};

function parseCsvStudents(text: string) {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];
  const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
  return lines.slice(1).map((line, idx) => {
    const cols = line.split(",").map((c) => c.trim().replace(/^"|"$/g, ""));
    const get = (k: string) => cols[headers.indexOf(k)] ?? "";
    return {
      absen_no: Number(get("absen_no") || idx + 1),
      name: get("name"),
      role: get("role") || "Anggota Kelas",
      nickname: get("nickname"),
      instagram: get("instagram"),
      quote: get("quote"),
      formal_photo_url:
        get("formal_photo_url") ||
        "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=500&q=80",
      candid_photo_url:
        get("candid_photo_url") ||
        "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=500&q=80",
      sort_order: Number(get("absen_no") || idx + 1),
      is_published: true,
    };
  });
}

export function StudentManager({ initial }: { initial: Student[] }) {
  const [students, setStudents] = useState<Student[]>(initial);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<(typeof EMPTY_STUDENT & { id?: string }) | null>(null);
  const [importPreview, setImportPreview] = useState<ReturnType<typeof parseCsvStudents> | null>(
    null
  );
  const [msg, setMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const filteredStudents = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        String(s.absen_no).includes(q) ||
        s.role.toLowerCase().includes(q) ||
        (s.nickname ?? "").toLowerCase().includes(q) ||
        (s.instagram ?? "").toLowerCase().includes(q)
    );
  }, [students, query]);

  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / STUDENTS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const paginatedStudents = filteredStudents.slice(
    (safePage - 1) * STUDENTS_PER_PAGE,
    safePage * STUDENTS_PER_PAGE
  );

  const downloadTemplate = () => {
    const csv = [
      "absen_no,name,role,nickname,instagram,quote,formal_photo_url,candid_photo_url",
      "1,Raka Pratama,Ketua Kelas,Si Paling Tegas,@rakapratama,Absen aman kas aman,https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=500&q=80,https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=500&q=80",
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "template-36-murid-xii-kartini-8.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleBulkFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    try {
      if (file.name.endsWith(".json")) {
        const parsed = JSON.parse(text);
        setImportPreview(Array.isArray(parsed) ? parsed : []);
      } else {
        setImportPreview(parseCsvStudents(text));
      }
      setMsg(null);
    } catch {
      setMsg("Format CSV/JSON tidak bisa dibaca.");
    }
    e.target.value = "";
  };

  const confirmBulkImport = () => {
    if (!importPreview?.length) return;
    startTransition(async () => {
      const res = await bulkImportStudents(importPreview);
      setMsg(res.message);
      if (res.ok) {
        setImportPreview(null);
      }
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    startTransition(async () => {
      const res = await upsertEntity("students", editing);
      setMsg(res.message);
      if (res.ok) {
        setEditing(null);
      }
    });
  };

  const handleDelete = (id: string) => {
    startTransition(async () => {
      const res = await deleteEntity("students", id);
      setMsg(res.message);
      if (res.ok) {
        setStudents((prev) => prev.filter((s) => s.id !== id));
      }
    });
  };

  const inputCls =
    "w-full h-9 rounded-lg border border-[var(--admin-border)] bg-[var(--admin-bg)] px-3 text-sm text-text-primary focus:border-accent-solid focus:outline-none";

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Anggota Kelas</h1>
          <p className="text-sm text-text-secondary">
            Kelola profil 36 murid (foto formal depan & candid belakang) atau impor massal via CSV/JSON.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={downloadTemplate}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--admin-border)] bg-[var(--admin-card)] px-3 text-xs font-medium text-text-primary hover:bg-[var(--admin-raised)]"
          >
            <Download className="h-3.5 w-3.5 text-text-muted" />
            <span>Template CSV</span>
          </button>

          <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-[var(--admin-border)] bg-[var(--admin-card)] px-3 text-xs font-medium text-text-primary hover:bg-[var(--admin-raised)]">
            <Upload className="h-3.5 w-3.5 text-text-muted" />
            <span>Bulk Import CSV/JSON</span>
            <input
              type="file"
              accept=".csv,.json"
              onChange={handleBulkFile}
              className="sr-only"
            />
          </label>

          <button
            type="button"
            onClick={() =>
              setEditing({
                ...EMPTY_STUDENT,
                absen_no: students.length + 1,
                sort_order: students.length + 1,
              })
            }
            className="inline-flex h-9 items-center gap-2 rounded-lg bg-accent-solid px-3.5 text-xs font-medium text-accent-foreground hover:opacity-90"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Tambah Murid</span>
          </button>
        </div>
      </div>

      {msg && (
        <div className="rounded-xl border border-[var(--admin-border)] bg-[var(--admin-card)] px-4 py-3 text-sm text-text-secondary">
          {msg}
        </div>
      )}

      {/* Bulk Import Preview */}
      {importPreview && (
        <div className="space-y-4 rounded-2xl border border-accent-solid/40 bg-[var(--admin-card)] p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold">
                Pratinjau Bulk Import ({importPreview.length} murid)
              </h2>
              <p className="text-xs text-text-muted">
                Data dengan nomor absen sama akan diperbarui (upsert).
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setImportPreview(null)}
                className="h-8 rounded-lg border border-[var(--admin-border)] px-3 text-xs"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmBulkImport}
                disabled={isPending}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-accent-solid px-3 text-xs font-medium text-accent-foreground"
              >
                <Check className="h-3.5 w-3.5" />
                <span>{isPending ? "Mengimpor..." : "Konfirmasi Import"}</span>
              </button>
            </div>
          </div>
          <div className="max-h-60 overflow-auto rounded-lg border border-[var(--admin-border)]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--admin-raised)] text-text-muted">
                <tr>
                  <th className="px-3 py-2">Absen</th>
                  <th className="px-3 py-2">Nama</th>
                  <th className="px-3 py-2">Peran</th>
                  <th className="px-3 py-2">Julukan</th>
                  <th className="px-3 py-2">Instagram</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--admin-border)]">
                {importPreview.map((r, i) => (
                  <tr key={i}>
                    <td className="tabular px-3 py-2 font-mono">{r.absen_no}</td>
                    <td className="px-3 py-2 font-medium">{r.name}</td>
                    <td className="px-3 py-2">{r.role}</td>
                    <td className="px-3 py-2 text-text-muted">{r.nickname}</td>
                    <td className="px-3 py-2 font-mono text-text-muted">{r.instagram}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Edit / Create Drawer Form */}
      {editing && (
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-2xl border border-[var(--admin-border)] bg-[var(--admin-card)] p-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">
              {editing.id ? "Edit Profil Murid" : "Tambah Murid Baru"}
            </h2>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-text-muted hover:text-text-primary"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="space-y-1">
              <span className="text-xs text-text-secondary">No. Absen</span>
              <input
                type="number"
                className={inputCls}
                value={editing.absen_no}
                onChange={(e) => setEditing({ ...editing, absen_no: Number(e.target.value) })}
                required
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs text-text-secondary">Nama Lengkap</span>
              <input
                className={inputCls}
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                required
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs text-text-secondary">Peran di Kelas</span>
              <input
                className={inputCls}
                value={editing.role}
                onChange={(e) => setEditing({ ...editing, role: e.target.value })}
                required
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs text-text-secondary">Julukan</span>
              <input
                className={inputCls}
                value={editing.nickname}
                onChange={(e) => setEditing({ ...editing, nickname: e.target.value })}
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1">
              <span className="text-xs text-text-secondary">Instagram</span>
              <input
                className={inputCls}
                value={editing.instagram}
                onChange={(e) => setEditing({ ...editing, instagram: e.target.value })}
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs text-text-secondary">Kutipan Singkat</span>
              <input
                className={inputCls}
                value={editing.quote}
                onChange={(e) => setEditing({ ...editing, quote: e.target.value })}
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="block space-y-1">
                <span className="text-xs text-text-secondary">URL Foto Formal (Depan)</span>
                <input
                  className={inputCls}
                  value={editing.formal_photo_url}
                  onChange={(e) => setEditing({ ...editing, formal_photo_url: e.target.value })}
                  required
                />
              </label>
              <MediaUploader
                bucket="class-media"
                folder="students/formal"
                maxWidth={900}
                label="Unggah Foto Formal (Auto AVIF/WebP)"
                onUploaded={(url) => setEditing((cur) => (cur ? { ...cur, formal_photo_url: url } : cur))}
              />
            </div>
            <div className="space-y-2">
              <label className="block space-y-1">
                <span className="text-xs text-text-secondary">URL Foto Candid (Belakang)</span>
                <input
                  className={inputCls}
                  value={editing.candid_photo_url}
                  onChange={(e) => setEditing({ ...editing, candid_photo_url: e.target.value })}
                  required
                />
              </label>
              <MediaUploader
                bucket="class-media"
                folder="students/candid"
                maxWidth={900}
                label="Unggah Foto Candid (Auto AVIF/WebP)"
                onUploaded={(url) => setEditing((cur) => (cur ? { ...cur, candid_photo_url: url } : cur))}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="h-9 rounded-lg border border-[var(--admin-border)] px-4 text-xs"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="h-9 rounded-lg bg-accent-solid px-4 text-xs font-medium text-accent-foreground"
            >
              {isPending ? "Menyimpan..." : "Simpan Murid"}
            </button>
          </div>
        </form>
      )}

      {/* Search Bar */}
      <div className="relative max-w-sm">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-text-muted"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(1);
          }}
          placeholder="Cari nama, no. absen, peran, atau julukan..."
          aria-label="Cari murid"
          className="h-9 w-full rounded-xl border border-[var(--admin-border)] bg-[var(--admin-card)] pr-3 pl-9 text-xs text-text-primary placeholder:text-text-muted focus:border-accent-solid focus:outline-none"
        />
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-[var(--admin-border)] bg-[var(--admin-card)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--admin-border)] bg-[var(--admin-raised)] text-xs text-text-muted">
              <tr>
                <th className="px-4 py-3">Absen</th>
                <th className="px-4 py-3">Murid</th>
                <th className="px-4 py-3">Peran & Julukan</th>
                <th className="px-4 py-3">Instagram</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--admin-border)]">
              {paginatedStudents.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-xs text-text-muted">
                    Tidak ada murid yang cocok dengan pencarian.
                  </td>
                </tr>
              ) : (
                paginatedStudents.map((s) => (
                  <tr key={s.id} className="hover:bg-black/[0.02] dark:hover:bg-white/[0.02]">
                    <td className="tabular px-4 py-3 font-mono text-xs text-text-muted">
                      {String(s.absen_no).padStart(2, "0")}
                    </td>
                    <td className="px-4 py-3 font-medium">{s.name}</td>
                    <td className="px-4 py-3 text-xs text-text-secondary">
                      {s.role}
                      {s.nickname ? ` · ${s.nickname}` : ""}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-text-muted">{s.instagram}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setEditing(s)}
                          aria-label={`Edit ${s.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-text-muted hover:bg-[var(--admin-raised)] hover:text-text-primary"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(s.id)}
                          aria-label={`Hapus ${s.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-text-muted hover:bg-red-500/10 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AdminPagination
        page={safePage}
        pageSize={STUDENTS_PER_PAGE}
        totalItems={filteredStudents.length}
        onPageChange={setPage}
        itemLabel="murid"
      />
    </div>
  );
}
