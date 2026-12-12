"use client";

import React, { useState, useTransition } from "react";
import type { SiteSettings } from "@/types/database";
import { updateSiteSettings } from "@/lib/actions/admin";
import { MediaUploader } from "@/components/admin/MediaUploader";

export function SettingsForm({ initial }: { initial: SiteSettings }) {
  const [form, setForm] = useState({
    class_name: initial.class_name,
    cohort_label: initial.cohort_label,
    hero_tagline: initial.hero_tagline,
    hero_bg_url: initial.hero_bg_url,
    hero_cutout_url: initial.hero_cutout_url ?? "",
    manifesto_text: initial.manifesto_text,
    reunion_at: initial.reunion_at.slice(0, 16),
    raw_archive_url: initial.raw_archive_url ?? "#galeri",
    footer_quote: initial.footer_quote,
    footer_note: initial.footer_note,
    total_students_override: initial.total_students_override ?? 36,
    total_moments_label: initial.total_moments_label,
    preloader_enabled: initial.preloader_enabled ?? true,
    preloader_top_label: initial.preloader_top_label ?? "ARSIP KENANGAN",
    preloader_center_label: initial.preloader_center_label ?? "MEMUAT RUANG CERITA",
    preloader_bottom_label: initial.preloader_bottom_label ?? "MENYIAPKAN BINGKAI HERO",
    preloader_phrases_text: (
      initial.preloader_phrases ?? [
        "36 Murid.",
        "120+ Momen.",
        "1 Keluarga.",
        `${initial.class_name}.`,
      ]
    ).join("\n"),
  });
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const phrases = form.preloader_phrases_text
        .split(/\r?\n|,/)
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await updateSiteSettings({
        class_name: form.class_name,
        cohort_label: form.cohort_label,
        hero_tagline: form.hero_tagline,
        hero_bg_url: form.hero_bg_url,
        hero_cutout_url: form.hero_cutout_url,
        manifesto_text: form.manifesto_text,
        reunion_at: new Date(form.reunion_at).toISOString(),
        raw_archive_url: form.raw_archive_url,
        footer_quote: form.footer_quote,
        footer_note: form.footer_note,
        total_students_override: form.total_students_override,
        total_moments_label: form.total_moments_label,
        preloader_enabled: form.preloader_enabled,
        preloader_top_label: form.preloader_top_label,
        preloader_center_label: form.preloader_center_label,
        preloader_bottom_label: form.preloader_bottom_label,
        preloader_phrases:
          phrases.length > 0
            ? phrases
            : ["36 Murid.", "120+ Momen.", "1 Keluarga.", `${form.class_name}.`],
      });
      setFeedback({ ok: res.ok, msg: res.message });
    });
  };

  const inputCls =
    "w-full h-10 rounded-lg border border-[var(--admin-border)] bg-[var(--admin-bg)] px-3 text-sm text-text-primary focus:border-accent-solid focus:outline-none";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4 rounded-2xl border border-[var(--admin-border)] bg-[var(--admin-card)] p-5">
          <h2 className="text-sm font-medium text-text-primary">Identitas & Hero</h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5">
              <span className="text-xs text-text-secondary">Nama Kelas</span>
              <input
                className={inputCls}
                value={form.class_name}
                onChange={(e) => setForm({ ...form, class_name: e.target.value })}
                required
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs text-text-secondary">Angkatan</span>
              <input
                className={inputCls}
                value={form.cohort_label}
                onChange={(e) => setForm({ ...form, cohort_label: e.target.value })}
                required
              />
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs text-text-secondary">Tagline Hero</span>
            <input
              className={inputCls}
              value={form.hero_tagline}
              onChange={(e) => setForm({ ...form, hero_tagline: e.target.value })}
              required
            />
          </label>

          <div className="space-y-2">
            <label className="block space-y-1.5">
              <span className="text-xs text-text-secondary">URL Background Hero</span>
              <input
                className={inputCls}
                value={form.hero_bg_url}
                onChange={(e) => setForm({ ...form, hero_bg_url: e.target.value })}
                required
              />
            </label>
            <MediaUploader
              bucket="class-media"
              folder="hero"
              maxWidth={1800}
              label="Unggah Foto Background (Auto AVIF/WebP)"
              onUploaded={(url) => setForm((f) => ({ ...f, hero_bg_url: url }))}
            />
          </div>

          <div className="space-y-2">
            <label className="block space-y-1.5">
              <span className="text-xs text-text-secondary">
                URL Cutout Foto Sekelas (PNG Transparan, opsional)
              </span>
              <input
                className={inputCls}
                placeholder="Kosongkan untuk siluet editorial default"
                value={form.hero_cutout_url}
                onChange={(e) => setForm({ ...form, hero_cutout_url: e.target.value })}
              />
            </label>
            <MediaUploader
              bucket="class-media"
              folder="hero"
              accept="image/png,image/webp"
              hasAlpha
              maxWidth={1800}
              label="Unggah Cutout (Auto WebP Transparan)"
              onUploaded={(url) => setForm((f) => ({ ...f, hero_cutout_url: url }))}
            />
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-[var(--admin-border)] bg-[var(--admin-card)] p-5">
          <h2 className="text-sm font-medium text-text-primary">
            Manifesto, Statistik & Reuni
          </h2>

          <label className="block space-y-1.5">
            <span className="text-xs text-text-secondary">Teks Manifesto Kelas</span>
            <textarea
              rows={4}
              className="w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-bg)] p-3 text-sm text-text-primary focus:border-accent-solid focus:outline-none"
              value={form.manifesto_text}
              onChange={(e) => setForm({ ...form, manifesto_text: e.target.value })}
              required
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5">
              <span className="text-xs text-text-secondary">Jumlah Murid (Stat)</span>
              <input
                type="number"
                className={inputCls}
                value={form.total_students_override}
                onChange={(e) =>
                  setForm({ ...form, total_students_override: Number(e.target.value) })
                }
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs text-text-secondary">Label Momen (mis. 120+)</span>
              <input
                className={inputCls}
                value={form.total_moments_label}
                onChange={(e) => setForm({ ...form, total_moments_label: e.target.value })}
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5">
              <span className="text-xs text-text-secondary">Target Tanggal Reuni</span>
              <input
                type="datetime-local"
                className={inputCls}
                value={form.reunion_at}
                onChange={(e) => setForm({ ...form, reunion_at: e.target.value })}
                required
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs text-text-secondary">Link Arsip Foto Raw</span>
              <input
                className={inputCls}
                value={form.raw_archive_url}
                onChange={(e) => setForm({ ...form, raw_archive_url: e.target.value })}
              />
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs text-text-secondary">Kutipan Penutup Footer</span>
            <input
              className={inputCls}
              value={form.footer_quote}
              onChange={(e) => setForm({ ...form, footer_quote: e.target.value })}
              required
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs text-text-secondary">Catatan Footer</span>
            <input
              className={inputCls}
              value={form.footer_note}
              onChange={(e) => setForm({ ...form, footer_note: e.target.value })}
              required
            />
          </label>
        </div>
      </div>

      {/* Preloader (Curved Liquid Intro) Configuration */}
      <div className="space-y-4 rounded-2xl border border-[var(--admin-border)] bg-[var(--admin-card)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-medium text-text-primary">
              Preloader (Curved Liquid Wipe)
            </h2>
            <p className="text-xs text-text-muted">
              Atur label dan frasa kinetik animasi loading sebelum masuk ke Hero Section.
            </p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-text-primary">
            <input
              type="checkbox"
              checked={form.preloader_enabled}
              onChange={(e) => setForm({ ...form, preloader_enabled: e.target.checked })}
              className="h-4 w-4 rounded accent-[var(--accent-solid)]"
            />
            <span>Aktifkan Preloader</span>
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <label className="block space-y-1.5">
            <span className="text-xs text-text-secondary">Label Kiri Atas</span>
            <input
              className={inputCls}
              value={form.preloader_top_label}
              onChange={(e) => setForm({ ...form, preloader_top_label: e.target.value })}
              placeholder="ARSIP KENANGAN"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs text-text-secondary">Label Tengah Atas</span>
            <input
              className={inputCls}
              value={form.preloader_center_label}
              onChange={(e) => setForm({ ...form, preloader_center_label: e.target.value })}
              placeholder="MEMUAT RUANG CERITA"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs text-text-secondary">Label Kiri Bawah</span>
            <input
              className={inputCls}
              value={form.preloader_bottom_label}
              onChange={(e) => setForm({ ...form, preloader_bottom_label: e.target.value })}
              placeholder="MENYIAPKAN BINGKAI HERO"
            />
          </label>
        </div>

        <label className="block space-y-1.5">
          <span className="text-xs text-text-secondary">
            Frasa Kinetik (1 frasa per baris, berganti tiap 25% progres — maks 6 baris)
          </span>
          <textarea
            rows={4}
            className="w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-bg)] p-3 font-mono text-xs text-text-primary focus:border-accent-solid focus:outline-none"
            value={form.preloader_phrases_text}
            onChange={(e) => setForm({ ...form, preloader_phrases_text: e.target.value })}
          />
        </label>
      </div>

      <div className="flex items-center justify-between gap-4">
        {feedback ? (
          <p
            className={
              feedback.ok
                ? "text-sm text-emerald-600 dark:text-emerald-400"
                : "text-sm text-red-600 dark:text-red-400"
            }
          >
            {feedback.msg}
          </p>
        ) : (
          <span />
        )}
        <button
          type="submit"
          disabled={isPending}
          className="h-10 rounded-lg bg-accent-solid px-5 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {isPending ? "Menyimpan..." : "Simpan Pengaturan"}
        </button>
      </div>
    </form>
  );
}
