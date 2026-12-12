"use client";

import React, { useState } from "react";
import { Upload, Loader2, Check } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { compressImageToWebP, formatBytes } from "@/lib/media/compress";

interface MediaUploaderProps {
  bucket: "class-media" | "class-audio";
  folder: string;
  accept?: string;
  hasAlpha?: boolean;
  maxWidth?: number;
  label?: string;
  onUploaded: (url: string, meta?: { width?: number; height?: number }) => void;
}

export function MediaUploader({
  bucket,
  folder,
  accept = "image/*",
  hasAlpha = false,
  maxWidth = 1600,
  label = "Unggah & kompres otomatis (AVIF/WebP)",
  onUploaded,
}: MediaUploaderProps) {
  const [busy, setBusy] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setSummary(null);

    if (!isSupabaseConfigured()) {
      setError("Hubungkan Supabase di .env untuk mengunggah file.");
      return;
    }

    setBusy(true);
    try {
      let uploadFile = file;
      let dims: { width?: number; height?: number } = {};
      let badgeText = "Terunggah";

      if (bucket === "class-media" && file.type.startsWith("image/")) {
        const compressed = await compressImageToWebP(file, {
          maxWidth,
          quality: hasAlpha ? 0.84 : 0.8,
          preferAvif: !hasAlpha,
          hasAlpha,
        });
        uploadFile = compressed.file;
        dims = { width: compressed.width, height: compressed.height };
        const savedPct =
          compressed.originalBytes > 0
            ? Math.max(
                0,
                Math.round(
                  ((compressed.originalBytes - compressed.compressedBytes) /
                    compressed.originalBytes) *
                    100
                )
              )
            : 0;
        badgeText = `${compressed.format.toUpperCase()} · ${formatBytes(compressed.compressedBytes)}${savedPct > 0 ? ` (-${savedPct}%)` : ""}`;
      }

      const supabase = createClient();
      const safeName = uploadFile.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const path = `${folder}/${Date.now()}-${safeName}`;

      const { error: uploadErr } = await supabase.storage
        .from(bucket)
        .upload(path, uploadFile, {
          upsert: true,
          cacheControl: "31536000",
          contentType: uploadFile.type,
        });

      if (uploadErr) throw uploadErr;

      const { data } = supabase.storage.from(bucket).getPublicUrl(path);
      onUploaded(data.publicUrl, dims);
      setSummary(badgeText);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengunggah file.");
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-1">
      <div className="flex flex-wrap items-center gap-2">
        <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-[var(--admin-border)] bg-[var(--admin-raised)] px-3 text-xs font-medium text-text-primary transition-colors hover:opacity-85">
          {busy ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : summary ? (
            <Check className="h-3.5 w-3.5 text-emerald-500" />
          ) : (
            <Upload className="h-3.5 w-3.5 text-text-muted" />
          )}
          <span>{busy ? "Mengompresi AVIF/WebP..." : label}</span>
          <input
            type="file"
            accept={accept}
            onChange={handleFileChange}
            disabled={busy}
            className="sr-only"
          />
        </label>
        {summary && (
          <span className="tabular rounded-md bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] text-emerald-600 dark:text-emerald-400">
            {summary}
          </span>
        )}
      </div>
      {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}
