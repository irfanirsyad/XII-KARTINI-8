"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence, MotionConfig } from "motion/react";
import {
  LayoutDashboard,
  Settings,
  Milestone,
  Images,
  Users,
  MessageSquareText,
  Trophy,
  Network,
  Music,
  BookOpen,
  Mail,
  RefreshCw,
  Sun,
  Moon,
  ExternalLink,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useTheme } from "@/components/providers/ThemeProvider";
import { revalidateLandingCache } from "@/lib/actions/admin";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

const navListVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.03,
      delayChildren: 0.08,
    },
  },
};

const navItemVariants = {
  hidden: { opacity: 0, x: -10 },
  show: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.28, ease: EASE },
  },
};

const NAV_GROUPS = [
  {
    label: "Umum",
    items: [
      { href: "/admin", label: "Ringkasan", icon: LayoutDashboard },
      { href: "/admin/settings", label: "Pengaturan Situs", icon: Settings },
    ],
  },
  {
    label: "Konten Utama",
    items: [
      { href: "/admin/timeline", label: "Timeline Fase", icon: Milestone },
      { href: "/admin/gallery", label: "Galeri DriftWall", icon: Images },
      { href: "/admin/students", label: "Anggota (36 Murid)", icon: Users },
      { href: "/admin/memories", label: "Moderasi Pesan", icon: MessageSquareText, showBadge: true },
    ],
  },
  {
    label: "Arsip & Interaktif",
    items: [
      { href: "/admin/awards", label: "Class Awards", icon: Trophy },
      { href: "/admin/structure", label: "Struktur Pengurus", icon: Network },
      { href: "/admin/soundtrack", label: "Class Soundtrack", icon: Music },
      { href: "/admin/kamus", label: "Kamus Kelas", icon: BookOpen },
      { href: "/admin/capsule", label: "Time Capsule", icon: Mail },
    ],
  },
];

export function AdminShell({
  children,
  pendingCount,
  configured,
}: {
  children: React.ReactNode;
  pendingCount: number;
  configured: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSyncCache = () => {
    startTransition(async () => {
      const res = await revalidateLandingCache();
      setStatusMsg(res.message);
      setTimeout(() => setStatusMsg(null), 3200);
    });
  };

  const handleSignOut = async () => {
    if (isSupabaseConfigured()) {
      const supabase = createClient();
      await supabase.auth.signOut();
    }
    router.push("/login");
    router.refresh();
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2 pt-1">
          <div>
            <p className="text-sm font-semibold tracking-tight text-text-primary">
              XII Kartini 8
            </p>
            <p className="text-xs text-text-muted">CMS Pengurus Kelas</p>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Tutup menu"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-text-muted hover:bg-black/5 dark:hover:bg-white/5 lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <motion.nav
          variants={navListVariants}
          initial="hidden"
          animate="show"
          className="space-y-5"
          aria-label="Navigasi Admin"
        >
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <motion.p
                variants={navItemVariants}
                className="mb-1.5 px-2 text-xs font-medium text-text-muted"
              >
                {group.label}
              </motion.p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active =
                    item.href === "/admin"
                      ? pathname === "/admin"
                      : pathname.startsWith(item.href);

                  return (
                    <motion.div key={item.href} variants={navItemVariants}>
                      <Link
                        href={item.href}
                        onClick={() => setDrawerOpen(false)}
                        className={cn(
                          "relative flex h-9 items-center justify-between rounded-lg px-2.5 text-sm transition-colors",
                          active
                            ? "font-medium text-text-primary"
                            : "text-text-secondary hover:bg-black/[0.04] hover:text-text-primary dark:hover:bg-white/[0.04]"
                        )}
                      >
                        {active && (
                          <motion.span
                            layoutId="admin-nav-active"
                            transition={{ duration: 0.24, ease: EASE }}
                            className="absolute inset-0 rounded-lg bg-[var(--admin-raised)] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                          />
                        )}
                        <span className="relative z-10 flex items-center gap-2.5">
                          <Icon
                            className={cn(
                              "h-4 w-4 shrink-0",
                              active ? "text-accent-solid" : "text-text-muted"
                            )}
                            strokeWidth={1.6}
                          />
                          <span>{item.label}</span>
                        </span>
                        {item.showBadge && pendingCount > 0 && (
                          <span className="tabular relative z-10 rounded-md bg-accent-solid px-1.5 py-0.5 font-mono text-[11px] font-medium text-accent-foreground">
                            {pendingCount}
                          </span>
                        )}
                      </Link>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          ))}
        </motion.nav>
      </div>

      <div className="space-y-1.5 border-t border-[var(--admin-border)] pt-4">
        <Link
          href="/"
          className="flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm text-text-secondary transition-colors hover:bg-black/[0.04] hover:text-text-primary dark:hover:bg-white/[0.04]"
        >
          <ExternalLink className="h-4 w-4 text-text-muted" strokeWidth={1.6} />
          <span>Lihat Landing Page</span>
        </Link>
        <button
          type="button"
          onClick={handleSignOut}
          className="flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-sm text-text-secondary transition-colors hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400"
        >
          <LogOut className="h-4 w-4" strokeWidth={1.6} />
          <span>Keluar</span>
        </button>
      </div>
    </div>
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[var(--admin-bg)] text-text-primary">
        {/* Desktop Fixed Sidebar with Entrance Animation */}
        <motion.aside
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.36, ease: EASE }}
          className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-[var(--admin-border)] bg-[var(--admin-sidebar)] lg:block"
        >
          {navContent}
        </motion.aside>

        {/* Mobile Slide-Over Drawer with AnimatePresence */}
        <AnimatePresence>
          {drawerOpen && (
            <div className="fixed inset-0 z-50 flex lg:hidden">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2, ease: EASE }}
                className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
                onClick={() => setDrawerOpen(false)}
              />
              <motion.aside
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ duration: 0.3, ease: EASE }}
                className="relative z-10 w-64 border-r border-[var(--admin-border)] bg-[var(--admin-sidebar)] shadow-2xl"
              >
                {navContent}
              </motion.aside>
            </div>
          )}
        </AnimatePresence>

        {/* Main Content Area */}
        <div className="lg:pl-64">
          <motion.header
            initial={{ y: -14, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.32, delay: 0.05, ease: EASE }}
            className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-[var(--admin-border)] bg-[var(--admin-bg)]/95 px-4 backdrop-blur-sm sm:px-6"
          >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Buka menu navigasi"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--admin-border)] bg-[var(--admin-card)] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 text-xs text-text-muted">
              <span
                className={cn(
                  "h-2 w-2 rounded-full",
                  configured ? "bg-emerald-500" : "bg-amber-500"
                )}
              />
              <span>
                {configured
                  ? "Terhubung ke Supabase"
                  : "Mode Demo Lokal (isi .env.local untuk simpan ke Supabase)"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {statusMsg && (
              <span className="hidden rounded-lg border border-[var(--admin-border)] bg-[var(--admin-card)] px-2.5 py-1 text-xs text-text-secondary sm:inline-block">
                {statusMsg}
              </span>
            )}
            <button
              type="button"
              onClick={handleSyncCache}
              disabled={isPending}
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-accent-solid px-3 text-xs font-medium text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              <RefreshCw className={cn("h-3.5 w-3.5", isPending && "animate-spin")} />
              <span className="hidden sm:inline">Publish & Sync Cache</span>
            </button>
            <button
              type="button"
              onClick={(e) => toggleTheme(e.currentTarget)}
              aria-label="Ganti mode terang atau gelap"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--admin-border)] bg-zinc-900 text-zinc-50 transition-colors hover:opacity-90 dark:bg-amber-400 dark:text-zinc-950"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" strokeWidth={1.8} />
              ) : (
                <Moon className="h-4 w-4" strokeWidth={1.8} />
              )}
            </button>
          </div>
          </motion.header>

          <main className="mx-auto max-w-[1440px] p-4 sm:p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </MotionConfig>
  );
}
