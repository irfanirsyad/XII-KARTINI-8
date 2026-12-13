"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Home, Milestone, Images, Users, Trophy, Mail, Sun, Moon } from "lucide-react";
import Dock, { type DockItemData } from "@/components/Dock";
import { useTheme } from "@/components/providers/ThemeProvider";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";

const SECTION_IDS = ["hero", "timeline", "galeri", "anggota", "awards", "capsule"] as const;

export function FloatingDockNav() {
  const progressRef = useRef<HTMLDivElement>(null);
  const themeBtnRef = useRef<HTMLSpanElement>(null);
  const { theme, toggleTheme } = useTheme();
  const { scrollTo } = useSmoothScroll();
  const [activeId, setActiveId] = useState<string>("hero");
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 640);
    check();
    window.addEventListener("resize", check, { passive: true });
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    let ticking = false;
    const syncScrollUi = () => {
      ticking = false;
      if (progressRef.current) {
        const maxScroll = Math.max(
          1,
          document.documentElement.scrollHeight - window.innerHeight
        );
        const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
        progressRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      }

      const mid = window.innerHeight * 0.5;
      let current: string = "hero";
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= mid) {
          current = id;
        }
      }
      setActiveId((prev) => (prev === current ? prev : current));
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(syncScrollUi);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const items: DockItemData[] = useMemo(
    () => [
      {
        icon: <Home className="h-4 w-4" strokeWidth={1.6} />,
        label: "Beranda",
        active: activeId === "hero",
        onClick: () => scrollTo("#hero"),
      },
      {
        icon: <Milestone className="h-4 w-4" strokeWidth={1.6} />,
        label: "Timeline",
        active: activeId === "timeline",
        onClick: () => scrollTo("#timeline"),
      },
      {
        icon: <Images className="h-4 w-4" strokeWidth={1.6} />,
        label: "Galeri",
        active: activeId === "galeri",
        onClick: () => scrollTo("#galeri"),
      },
      {
        icon: <Users className="h-4 w-4" strokeWidth={1.6} />,
        label: "Anggota",
        active: activeId === "anggota",
        onClick: () => scrollTo("#anggota"),
      },
      {
        icon: <Trophy className="h-4 w-4" strokeWidth={1.6} />,
        label: "Awards",
        active: activeId === "awards",
        onClick: () => scrollTo("#awards"),
      },
      {
        icon: <Mail className="h-4 w-4" strokeWidth={1.6} />,
        label: "Time Capsule",
        active: activeId === "capsule",
        onClick: () => scrollTo("#capsule"),
      },
      {
        separator: true,
      },
      {
        icon: (
          <span
            ref={themeBtnRef}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-zinc-900 text-zinc-50 dark:bg-amber-400 dark:text-zinc-950"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" strokeWidth={1.8} />
            ) : (
              <Moon className="h-4 w-4" strokeWidth={1.8} />
            )}
          </span>
        ),
        label: theme === "dark" ? "Mode Terang" : "Mode Gelap",
        onClick: () => toggleTheme(themeBtnRef.current),
      },
    ],
    [activeId, scrollTo, theme, toggleTheme]
  );

  return (
    <>
      {/* Top 3px Scroll Progress Bar */}
      <div
        className="pointer-events-none fixed left-0 right-0 top-0 z-[85] h-[3px]"
        aria-hidden="true"
      >
        <div
          ref={progressRef}
          className="h-full w-full origin-left scale-x-0 bg-accent-solid"
        />
      </div>

      {/* Bottom Floating Dock (Full-width pointer-events-none host so Dock measures real viewport width) */}
      <nav
        aria-label="Navigasi cepat"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-[85] h-24"
      >
        <Dock
          items={items}
          position="bottom"
          theme={theme}
          baseItemSize={44}
          magnification={isMobile ? 44 : 56}
          panelHeight={58}
          gap={6}
          roundness={1}
          accentColor={theme === "dark" ? "#f59e0b" : "#a83608"}
          showLabels={!isMobile}
          showIndicators
          className="pointer-events-auto"
        />
      </nav>
    </>
  );
}
