"use client";

import React, { useState } from "react";
import { Upload, Loader2, Check } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { compressImageToWebP } from "@/lib/media/compress";

interface MediaUploaderProps {
  bucket: "class-media" | "class-audio";
  folder: string;
  accept?: string;
  keepPng?: boolean;
  label?: string;
  onUploaded: (url: string, meta?: { width?: number; height?: number }) => void;
}

export function MediaUploader({
  bucket,
  folder,
  accept = "image/*",
  keepPng = false,
  label = "Unggah file",
  onUploaded,
}: MediaUploaderProps) {
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setDone(false);

    if (!isSupabaseConfigured()) {
      setError("Hubungkan Supabase di .env.local untuk mengunggah file.");
      return;
    }

    setBusy(true);
    try {
      let uploadFile = file;
      let dims: { width?: number; height?: number } = {};

      if (bucket === "class-media" && file.type.startsWith("image/")) {
        const compressed = await compressImageToWebP(file, {
          maxWidth: 1920,
          quality: 0.82,
          keepPng,
        });
        uploadFile = compressed.file;
        dims = { width: compressed.width, height: compressed.height };
      }

      const supabase = createClient();
      const safeName = uploadFile.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const path = `${folder}/${Date.now()}-${safeName}`;

      const { error: uploadErr } = await supabase.storage
        .from(bucket)
        .upload(path, uploadFile, { upsert: true });

      if (uploadErr) throw uploadErr;

      const { data } = supabase.storage.from(bucket).getPublicUrl(path);
      onUploaded(data.publicUrl, dims);
      setDone(true);
      setTimeout(() => setDone(false), 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengunggah file.");
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-1">
      <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-[var(--admin-border)] bg-[var(--admin-raised)] px-3 text-xs font-medium text-text-primary transition-colors hover:opacity-85">
        {busy ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : done ? (
          <Check className="h-3.5 w-3.5 text-emerald-500" />
        ) : (
          <Upload className="h-3.5 w-3.5 text-text-muted" />
        )}
        <span>{busy ? "Mengompresi & mengunggah..." : done ? "Terunggah" : label}</span>
        <input
          type="file"
          accept={accept}
          onChange={handleFileChange}
          disabled={busy}
          className="sr-only"
        />
      </label>
      {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}
