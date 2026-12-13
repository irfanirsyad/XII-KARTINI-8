"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface AdminPaginationProps {
  page: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (nextPage: number) => void;
  itemLabel?: string;
}

export function AdminPagination({
  page,
  pageSize,
  totalItems,
  onPageChange,
  itemLabel = "data",
}: AdminPaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  if (totalItems <= pageSize) return null;

  const safePage = Math.min(Math.max(1, page), totalPages);
  const startIdx = (safePage - 1) * pageSize + 1;
  const endIdx = Math.min(safePage * pageSize, totalItems);

  // Compact window of page numbers (max 5 buttons + ellipses avoided via sliding window)
  const windowSize = 5;
  let startPage = Math.max(1, safePage - Math.floor(windowSize / 2));
  const endPage = Math.min(totalPages, startPage + windowSize - 1);
  if (endPage - startPage + 1 < windowSize) {
    startPage = Math.max(1, endPage - windowSize + 1);
  }
  const pages: number[] = [];
  for (let p = startPage; p <= endPage; p++) pages.push(p);

  return (
    <nav
      aria-label="Navigasi halaman tabel"
      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--admin-border)] bg-[var(--admin-card)] px-4 py-3 text-xs"
    >
      <p className="tabular font-mono text-text-muted">
        Menampilkan <span className="text-text-primary">{startIdx}</span>–
        <span className="text-text-primary">{endIdx}</span> dari{" "}
        <span className="text-text-primary">{totalItems}</span> {itemLabel}
      </p>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onPageChange(safePage - 1)}
          disabled={safePage <= 1}
          aria-label="Halaman sebelumnya"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--admin-border)] bg-[var(--admin-bg)] text-text-secondary transition-colors hover:bg-[var(--admin-raised)] hover:text-text-primary disabled:pointer-events-none disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>

        {pages.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            aria-label={`Halaman ${p}`}
            aria-current={p === safePage ? "page" : undefined}
            className={cn(
              "tabular inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-2.5 font-mono text-xs font-medium transition-colors",
              p === safePage
                ? "bg-accent-solid text-accent-foreground"
                : "border border-[var(--admin-border)] bg-[var(--admin-bg)] text-text-secondary hover:bg-[var(--admin-raised)] hover:text-text-primary"
            )}
          >
            {p}
          </button>
        ))}

        <button
          type="button"
          onClick={() => onPageChange(safePage + 1)}
          disabled={safePage >= totalPages}
          aria-label="Halaman berikutnya"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--admin-border)] bg-[var(--admin-bg)] text-text-secondary transition-colors hover:bg-[var(--admin-raised)] hover:text-text-primary disabled:pointer-events-none disabled:opacity-40"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
