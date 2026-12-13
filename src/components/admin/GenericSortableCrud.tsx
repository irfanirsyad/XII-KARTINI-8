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
import { GripVertical, Plus, Trash2, Edit3, Lock, Unlock, X } from "lucide-react";
import {
  upsertEntity,
  deleteEntity,
  reorderEntities,
  toggleCapsuleLock,
} from "@/lib/actions/admin";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { AdminPagination } from "@/components/admin/AdminPagination";

const ITEMS_PER_PAGE = 12;

export interface FieldDef {
  key: string;
  label: string;
  type?: "text" | "textarea" | "select" | "checkbox" | "tags" | "image" | "audio";
  options?: { value: string; label: string }[];
  required?: boolean;
}

type TableName =
  | "timeline_phases"
  | "class_awards"
  | "org_structure"
  | "soundtrack_tracks"
  | "kamus_entries"
  | "time_capsules";

interface RowBase {
  id: string;
  sort_order?: number;
  is_locked?: boolean;
  [key: string]: unknown;
}

function SortableItemRow({
  item,
  titleKey,
  subtitleKey,
  onEdit,
  onDelete,
  onToggleLock,
}: {
  item: RowBase;
  titleKey: string;
  subtitleKey: string;
  onEdit: (item: RowBase) => void;
  onDelete: (id: string) => void;
  onToggleLock?: (id: string, nextLocked: boolean) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: item.id,
  });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className="flex items-center justify-between gap-4 rounded-xl border border-[var(--admin-border)] bg-[var(--admin-card)] px-4 py-3"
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
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{String(item[titleKey] ?? "")}</p>
          <p className="truncate text-xs text-text-muted">{String(item[subtitleKey] ?? "")}</p>
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        {onToggleLock && typeof item.is_locked === "boolean" && (
          <button
            type="button"
            onClick={() => onToggleLock(item.id, !item.is_locked)}
            title={item.is_locked ? "Buka segel surat" : "Segel surat"}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-text-muted hover:bg-[var(--admin-raised)] hover:text-text-primary"
          >
            {item.is_locked ? <Lock className="h-3.5 w-3.5 text-accent-solid" /> : <Unlock className="h-3.5 w-3.5" />}
          </button>
        )}
        <button
          type="button"
          onClick={() => onEdit(item)}
          aria-label="Edit item"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-text-muted hover:bg-[var(--admin-raised)] hover:text-text-primary"
        >
          <Edit3 className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onDelete(item.id)}
          aria-label="Hapus item"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-text-muted hover:bg-red-500/10 hover:text-red-600"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

export function GenericSortableCrud({
  table,
  heading,
  description,
  titleKey,
  subtitleKey,
  fields,
  defaults,
  initial,
  enableCapsuleLock = false,
}: {
  table: TableName;
  heading: string;
  description: string;
  titleKey: string;
  subtitleKey: string;
  fields: FieldDef[];
  defaults: Record<string, unknown>;
  initial: RowBase[];
  enableCapsuleLock?: boolean;
}) {
  const [items, setItems] = useState<RowBase[]>(initial);
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const sensors = useSensors(useSensor(PointerSensor));

  const totalPages = Math.max(1, Math.ceil(items.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const paginatedItems = items.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIdx = items.findIndex((i) => i.id === active.id);
    const newIdx = items.findIndex((i) => i.id === over.id);
    const next = arrayMove(items, oldIdx, newIdx);
    setItems(next);
    startTransition(async () => {
      const res = await reorderEntities(
        table,
        next.map((n) => n.id)
      );
      setMsg(res.message);
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    startTransition(async () => {
      const payload = { ...editing };
      for (const f of fields) {
        if (f.type === "tags" && typeof payload[f.key] === "string") {
          payload[f.key] = (payload[f.key] as string)
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean);
        }
      }
      const res = await upsertEntity(table, payload);
      setMsg(res.message);
      if (res.ok) setEditing(null);
    });
  };

  const handleDelete = (id: string) => {
    startTransition(async () => {
      const res = await deleteEntity(table, id);
      setMsg(res.message);
      if (res.ok) setItems((prev) => prev.filter((i) => i.id !== id));
    });
  };

  const handleToggleLock = (id: string, nextLocked: boolean) => {
    startTransition(async () => {
      const res = await toggleCapsuleLock(id, nextLocked);
      setMsg(res.message);
      if (res.ok) {
        setItems((prev) =>
          prev.map((i) => (i.id === id ? { ...i, is_locked: nextLocked } : i))
        );
      }
    });
  };

  const inputCls =
    "w-full h-9 rounded-lg border border-[var(--admin-border)] bg-[var(--admin-bg)] px-3 text-sm text-text-primary focus:border-accent-solid focus:outline-none";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">{heading}</h1>
          <p className="text-sm text-text-secondary">{description}</p>
        </div>
        <button
          type="button"
          onClick={() => setEditing({ ...defaults, sort_order: items.length + 1, is_published: true })}
          className="inline-flex h-9 items-center gap-2 rounded-lg bg-accent-solid px-3.5 text-xs font-medium text-accent-foreground hover:opacity-90"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Tambah Item</span>
        </button>
      </div>

      {msg && (
        <div className="rounded-xl border border-[var(--admin-border)] bg-[var(--admin-card)] px-4 py-3 text-sm text-text-secondary">
          {msg}
        </div>
      )}

      {editing && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-[var(--admin-border)] bg-[var(--admin-card)] p-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">
              {editing.id ? "Edit Item" : "Tambah Item Baru"}
            </h2>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-text-muted hover:text-text-primary"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {fields.map((f) => {
              const rawVal = editing[f.key];
              const strVal = Array.isArray(rawVal) ? rawVal.join(", ") : String(rawVal ?? "");

              if (f.type === "checkbox") {
                return (
                  <label key={f.key} className="flex items-center gap-2 pt-2 text-sm">
                    <input
                      type="checkbox"
                      checked={Boolean(rawVal)}
                      onChange={(e) => setEditing({ ...editing, [f.key]: e.target.checked })}
                      className="h-4 w-4 rounded accent-[var(--accent-solid)]"
                    />
                    <span>{f.label}</span>
                  </label>
                );
              }

              if (f.type === "select" && f.options) {
                return (
                  <label key={f.key} className="space-y-1">
                    <span className="text-xs text-text-secondary">{f.label}</span>
                    <select
                      className={inputCls}
                      value={strVal}
                      onChange={(e) => setEditing({ ...editing, [f.key]: e.target.value })}
                    >
                      {f.options.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </label>
                );
              }

              if (f.type === "textarea") {
                return (
                  <label key={f.key} className="space-y-1 sm:col-span-2">
                    <span className="text-xs text-text-secondary">{f.label}</span>
                    <textarea
                      rows={3}
                      required={f.required}
                      className="w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-bg)] p-3 text-sm text-text-primary focus:border-accent-solid focus:outline-none"
                      value={strVal}
                      onChange={(e) => setEditing({ ...editing, [f.key]: e.target.value })}
                    />
                  </label>
                );
              }

              return (
                <div key={f.key} className="space-y-2">
                  <label className="block space-y-1">
                    <span className="text-xs text-text-secondary">{f.label}</span>
                    <input
                      className={inputCls}
                      required={f.required}
                      value={strVal}
                      onChange={(e) => setEditing({ ...editing, [f.key]: e.target.value })}
                    />
                  </label>
                  {f.type === "image" && (
                    <MediaUploader
                      bucket="class-media"
                      folder={table}
                      label="Unggah Gambar (WebP)"
                      onUploaded={(url) =>
                        setEditing((cur) => (cur ? { ...cur, [f.key]: url } : cur))
                      }
                    />
                  )}
                  {f.type === "audio" && (
                    <MediaUploader
                      bucket="class-audio"
                      folder="tracks"
                      accept="audio/mpeg,audio/ogg,audio/mp4"
                      label="Unggah Audio (MP3/OGG)"
                      onUploaded={(url) =>
                        setEditing((cur) => (cur ? { ...cur, [f.key]: url } : cur))
                      }
                    />
                  )}
                </div>
              );
            })}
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
              {isPending ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        </form>
      )}

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={paginatedItems.map((i) => i.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-2">
            {paginatedItems.map((item) => (
              <SortableItemRow
                key={item.id}
                item={item}
                titleKey={titleKey}
                subtitleKey={subtitleKey}
                onEdit={(it) => setEditing(it)}
                onDelete={handleDelete}
                onToggleLock={enableCapsuleLock ? handleToggleLock : undefined}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      <AdminPagination
        page={safePage}
        pageSize={ITEMS_PER_PAGE}
        totalItems={items.length}
        onPageChange={setPage}
        itemLabel="item"
      />
    </div>
  );
}
