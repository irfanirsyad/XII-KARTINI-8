"use client";

import React, { useState, useTransition } from "react";
import { Check, X, Trash2 } from "lucide-react";
import type { WallMemory, MemoryStatus } from "@/types/database";
import { moderateMemory, deleteEntity } from "@/lib/actions/admin";
import { AdminPagination } from "@/components/admin/AdminPagination";
import { cn } from "@/lib/utils";

const MEMORIES_PER_PAGE = 10;

const TABS: { key: MemoryStatus; label: string }[] = [
  { key: "pending", label: "Menunggu" },
  { key: "approved", label: "Disetujui" },
  { key: "rejected", label: "Ditolak" },
];

export function MemoryModerator({ initial }: { initial: WallMemory[] }) {
  const [memories, setMemories] = useState<WallMemory[]>(initial);
  const [tab, setTab] = useState<MemoryStatus>("pending");
  const [page, setPage] = useState(1);
  const [msg, setMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const filtered = memories.filter((m) => m.status === tab);
  const totalPages = Math.max(1, Math.ceil(filtered.length / MEMORIES_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * MEMORIES_PER_PAGE,
    safePage * MEMORIES_PER_PAGE
  );

  const handleStatus = (id: string, status: MemoryStatus, rowGroup?: 1 | 2) => {
    startTransition(async () => {
      const res = await moderateMemory(id, status, rowGroup);
      setMsg(res.message);
      if (res.ok) {
        setMemories((prev) =>
          prev.map((m) => (m.id === id ? { ...m, status, row_group: rowGroup ?? m.row_group } : m))
        );
      }
    });
  };

  const handleDelete = (id: string) => {
    startTransition(async () => {
      const res = await deleteEntity("wall_memories", id);
      setMsg(res.message);
      if (res.ok) setMemories((prev) => prev.filter((m) => m.id !== id));
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Moderasi Wall of Memories</h1>
        <p className="text-sm text-text-secondary">
          Setiap pesan dari form publik masuk ke antrean Menunggu sebelum tampil di marquee landing page.
        </p>
      </div>

      <div className="flex items-center gap-1 rounded-xl border border-[var(--admin-border)] bg-[var(--admin-card)] p-1 w-fit">
        {TABS.map((t) => {
          const count = memories.filter((m) => m.status === t.key).length;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => {
                setTab(t.key);
                setPage(1);
              }}
              className={cn(
                "inline-flex h-8 items-center gap-2 rounded-lg px-3 text-xs font-medium transition-colors",
                tab === t.key
                  ? "bg-[var(--admin-raised)] text-text-primary"
                  : "text-text-muted hover:text-text-primary"
              )}
            >
              <span>{t.label}</span>
              <span className="tabular font-mono text-[11px] opacity-75">{count}</span>
            </button>
          );
        })}
      </div>

      {msg && (
        <div className="rounded-xl border border-[var(--admin-border)] bg-[var(--admin-card)] px-4 py-3 text-sm text-text-secondary">
          {msg}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[var(--admin-border)] bg-[var(--admin-card)] p-8 text-center text-sm text-text-muted">
          Tidak ada pesan pada status ini.
        </div>
      ) : (
        <>
          <div className="grid gap-3 md:grid-cols-2">
            {paginated.map((m) => (
              <div
                key={m.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--admin-border)] bg-[var(--admin-card)] p-5"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold">{m.author_name}</span>
                    <span className="rounded-md bg-[var(--admin-raised)] px-2 py-0.5 font-mono text-[11px] text-text-secondary">
                      {m.category} · Baris {m.row_group}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-text-secondary">“{m.message}”</p>
                </div>

                <div className="flex items-center justify-between border-t border-[var(--admin-border)] pt-3">
                  <div className="flex items-center gap-1.5">
                    {m.status !== "approved" && (
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleStatus(m.id, "approved", m.row_group)}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-accent-solid px-3 text-xs font-medium text-accent-foreground"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Setujui</span>
                      </button>
                    )}
                    {m.status !== "rejected" && (
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleStatus(m.id, "rejected")}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--admin-border)] px-3 text-xs text-text-secondary hover:text-text-primary"
                      >
                        <X className="h-3.5 w-3.5" />
                        <span>Tolak</span>
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleDelete(m.id)}
                    aria-label="Hapus pesan"
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-text-muted hover:bg-red-500/10 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <AdminPagination
            page={safePage}
            pageSize={MEMORIES_PER_PAGE}
            totalItems={filtered.length}
            onPageChange={setPage}
            itemLabel="pesan"
          />
        </>
      )}
    </div>
  );
}
