"use client";

import React, { useState, useTransition } from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Upload, Trash2, Loader2, Plus } from "lucide-react";
import type { GalleryItem } from "@/types/database";
import { upsertEntity, deleteEntity, reorderEntities } from "@/lib/actions/admin";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { compressImageToWebP } from "@/lib/media/compress";
import { AdminPagination } from "@/components/admin/AdminPagination";

const GALLERY_PER_PAGE = 12;

function SortableGalleryRow({
  item,
  onDelete,
}: {
  item: GalleryItem;
  onDelete: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: item.id,
  });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className="flex items-center justify-between gap-4 rounded-xl border border-[var(--admin-border)] bg-[var(--admin-card)] p-3"
    >
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          {...attributes}
          {...listeners}
          aria-label="Geser urutan"
          className="cursor-grab text-text-muted hover:text-text-primary"
        >
          <GripVertical className="h-4 w-4" />
        </button>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.image_url}
          alt={item.title}
          width={64}
          height={48}
          loading="lazy"
          decoding="async"
          className="h-12 w-16 shrink-0 rounded-lg object-cover bg-zinc-900"
        />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{item.title}</p>
          <p className="truncate text-xs text-text-muted">
            {item.tag} · {item.date_label} · {item.location}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onDelete(item.id)}
        aria-label={`Hapus ${item.title}`}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-text-muted hover:bg-red-500/10 hover:text-red-600"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}

export function GalleryManager({ initial }: { initial: GalleryItem[] }) {
  const [items, setItems] = useState<GalleryItem[]>(initial);
  const [page, setPage] = useState(1);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [draft, setDraft] = useState({
    tag: "Candid",
    title: "",
    date_label: "Mei 2026",
    location: "Sekolah",
    story: "",
    image_url: "",
  });
  const [isPending, startTransition] = useTransition();

  const sensors = useSensors(useSensor(PointerSensor));

  const totalPages = Math.max(1, Math.ceil(items.length / GALLERY_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const paginatedItems = items.slice(
    (safePage - 1) * GALLERY_PER_PAGE,
    safePage * GALLERY_PER_PAGE
  );

  const handleMultiUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    if (!isSupabaseConfigured()) {
      setMsg("Hubungkan Supabase di .env.local untuk multi-upload foto ke Storage.");
      return;
    }
    setUploading(true);
    setMsg(null);
    const supabase = createClient();
    let uploaded = 0;

    for (const file of files) {
      try {
        const { file: optimized, width, height } = await compressImageToWebP(file, {
          maxWidth: 1400,
          quality: 0.78,
          preferAvif: true,
        });
        const safeName = optimized.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        const path = `gallery/${Date.now()}-${safeName}`;
        const { error } = await supabase.storage.from("class-media").upload(path, optimized, {
          cacheControl: "31536000",
          contentType: optimized.type,
        });
        if (error) continue;
        const { data } = supabase.storage.from("class-media").getPublicUrl(path);
        const title = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ");
        await upsertEntity("gallery_items", {
          tag: "Arsip",
          title,
          date_label: "2026",
          location: "XII Kartini 8",
          story: "Diunggah melalui galeri arsip pengurus kelas.",
          image_url: data.publicUrl,
          width,
          height,
          sort_order: items.length + uploaded + 1,
          is_published: true,
        });
        uploaded++;
      } catch {
        // continue remaining files
      }
    }

    setUploading(false);
    setMsg(`${uploaded} dari ${files.length} foto dikompresi ke WebP dan ditambahkan ke DriftWall.`);
    e.target.value = "";
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIdx = items.findIndex((i) => i.id === active.id);
    const newIdx = items.findIndex((i) => i.id === over.id);
    const next = arrayMove(items, oldIdx, newIdx);
    setItems(next);
    startTransition(async () => {
      const res = await reorderEntities(
        "gallery_items",
        next.map((n) => n.id)
      );
      setMsg(res.message);
    });
  };

  const handleAddSingle = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await upsertEntity("gallery_items", {
        ...draft,
        width: 1200,
        height: 800,
        sort_order: items.length + 1,
        is_published: true,
      });
      setMsg(res.message);
      if (res.ok) setShowAdd(false);
    });
  };

  const handleDelete = (id: string) => {
    startTransition(async () => {
      const res = await deleteEntity("gallery_items", id);
      setMsg(res.message);
      if (res.ok) setItems((prev) => prev.filter((i) => i.id !== id));
    });
  };

  const inputCls =
    "w-full h-9 rounded-lg border border-[var(--admin-border)] bg-[var(--admin-bg)] px-3 text-sm text-text-primary focus:border-accent-solid focus:outline-none";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Galeri DriftWall</h1>
          <p className="text-sm text-text-secondary">
            Multi-upload foto (otomatis dikonversi ke WebP) dan seret untuk mengatur urutan tampil.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg bg-accent-solid px-3.5 text-xs font-medium text-accent-foreground hover:opacity-90">
            {uploading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Upload className="h-3.5 w-3.5" />
            )}
            <span>{uploading ? "Mengompresi WebP..." : "Multi-Upload Foto (WebP)"}</span>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleMultiUpload}
              disabled={uploading}
              className="sr-only"
            />
          </label>
          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--admin-border)] bg-[var(--admin-card)] px-3 text-xs font-medium"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Tambah via URL</span>
          </button>
        </div>
      </div>

      {msg && (
        <div className="rounded-xl border border-[var(--admin-border)] bg-[var(--admin-card)] px-4 py-3 text-sm text-text-secondary">
          {msg}
        </div>
      )}

      {showAdd && (
        <form
          onSubmit={handleAddSingle}
          className="grid gap-3 rounded-2xl border border-[var(--admin-border)] bg-[var(--admin-card)] p-5 sm:grid-cols-2"
        >
          <input
            placeholder="Judul foto"
            className={inputCls}
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
            required
          />
          <input
            placeholder="Tag (mis. Study Tour, Candid)"
            className={inputCls}
            value={draft.tag}
            onChange={(e) => setDraft({ ...draft, tag: e.target.value })}
            required
          />
          <input
            placeholder="Tanggal (mis. 14 Nov 2024)"
            className={inputCls}
            value={draft.date_label}
            onChange={(e) => setDraft({ ...draft, date_label: e.target.value })}
            required
          />
          <input
            placeholder="Lokasi"
            className={inputCls}
            value={draft.location}
            onChange={(e) => setDraft({ ...draft, location: e.target.value })}
            required
          />
          <input
            placeholder="URL Gambar"
            className={`${inputCls} sm:col-span-2`}
            value={draft.image_url}
            onChange={(e) => setDraft({ ...draft, image_url: e.target.value })}
            required
          />
          <input
            placeholder="Cerita singkat di Lightbox"
            className={`${inputCls} sm:col-span-2`}
            value={draft.story}
            onChange={(e) => setDraft({ ...draft, story: e.target.value })}
            required
          />
          <div className="flex justify-end gap-2 sm:col-span-2">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="h-9 rounded-lg border border-[var(--admin-border)] px-3 text-xs"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="h-9 rounded-lg bg-accent-solid px-4 text-xs font-medium text-accent-foreground"
            >
              Simpan Foto
            </button>
          </div>
        </form>
      )}

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={paginatedItems.map((i) => i.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-2">
            {paginatedItems.map((item) => (
              <SortableGalleryRow key={item.id} item={item} onDelete={handleDelete} />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      <AdminPagination
        page={safePage}
        pageSize={GALLERY_PER_PAGE}
        totalItems={items.length}
        onPageChange={setPage}
        itemLabel="foto"
      />
    </div>
  );
}
