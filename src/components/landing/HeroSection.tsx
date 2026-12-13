"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowDownRight } from "lucide-react";
import type { SiteSettings } from "@/types/database";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";

export function HeroSection({
  settings,
  studentCount,
}: {
  settings: SiteSettings;
  studentCount: number;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollTo } = useSmoothScroll();
  const [cutoutReady, setCutoutReady] = useState(false);

  // Layer 3 cutout is visually identical to Layer 1 until scroll reveals Layer 2 typography.
  // Deferring cutout fetch until first interaction (or post-load idle) gives Layer 1 100% bandwidth for fast LCP.
  useEffect(() => {
    if (!settings.hero_cutout_url) return;
    let done = false;
    const activate = () => {
      if (done) return;
      done = true;
      setCutoutReady(true);
      cleanup();
    };
    const cleanup = () => {
      window.removeEventListener("scroll", activate);
      window.removeEventListener("wheel", activate);
      window.removeEventListener("touchstart", activate);
      window.removeEventListener("pointermove", activate);
      window.removeEventListener("keydown", activate);
    };
    window.addEventListener("scroll", activate, { passive: true });
    window.addEventListener("wheel", activate, { passive: true });
    window.addEventListener("touchstart", activate, { passive: true });
    window.addEventListener("pointermove", activate, { passive: true });
    window.addEventListener("keydown", activate, { passive: true });
    return cleanup;
  }, [settings.hero_cutout_url]);

  useEffect(() => {
    let ctx: { revert: () => void } | null = null;
    let cancelled = false;
    let started = false;

    const yieldToMain = () => new Promise<void>((resolve) => window.setTimeout(resolve, 0));

    const initHeroPin = async () => {
      if (started || cancelled) return;
      started = true;
      const { default: gsap } = await import("gsap");
      await yieldToMain();
      if (cancelled) return;
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      gsap.registerPlugin(ScrollTrigger);
      await yieldToMain();
      if (cancelled || !sectionRef.current) return;

      ctx = gsap.context(() => {
        const mm = gsap.matchMedia();
        mm.add("(prefers-reduced-motion: no-preference)", () => {
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top top",
              end: "+=130%",
              pin: true,
              scrub: 1,
              invalidateOnRefresh: true,
            },
          });

          tl.fromTo(
            "#hero-scroll-cue",
            { opacity: 1, y: 0 },
            { opacity: 0, y: -12, duration: 0.2, immediateRender: true },
            0
          )
            .fromTo(
              ["#hero-bg-layer", "#hero-cutout-layer"],
              { scale: 1, transformOrigin: "center center" },
              { scale: 1.06, transformOrigin: "center center", ease: "none", duration: 1 },
              0
            )
            .fromTo(
              "#hero-text-layer",
              { yPercent: 32, opacity: 0, scale: 0.94 },
              {
                yPercent: -10,
                opacity: 1,
                scale: 1,
                ease: "power2.out",
                duration: 0.85,
                immediateRender: true,
              },
              0.05
            )
            .fromTo(
              "#hero-frame-layer",
              { scale: 1.14, opacity: 0 },
              { scale: 1, opacity: 1, ease: "power2.out", duration: 0.7, immediateRender: true },
              0.3
            );
        });
      }, sectionRef);
    };

    const delayMs = settings.preloader_enabled === false ? 120 : 1200;
    const timer = window.setTimeout(() => {
      void initHeroPin();
    }, delayMs);

    const onEarlyIntent = () => {
      window.clearTimeout(timer);
      void initHeroPin();
    };
    window.addEventListener("wheel", onEarlyIntent, { passive: true, once: true });
    window.addEventListener("touchstart", onEarlyIntent, { passive: true, once: true });
    window.addEventListener("keydown", onEarlyIntent, { passive: true, once: true });

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      window.removeEventListener("wheel", onEarlyIntent);
      window.removeEventListener("touchstart", onEarlyIntent);
      window.removeEventListener("keydown", onEarlyIntent);
      ctx?.revert();
    };
  }, [settings.preloader_enabled]);

  const displayStudents = settings.total_students_override ?? studentCount;

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative z-10 h-screen w-full overflow-hidden bg-[#EAE5DC] dark:bg-[#0D0D10]"
    >
      {/* Layer 1: School Courtyard Background */}
      <div id="hero-bg-layer" className="absolute inset-0 z-10 will-change-transform">
        <Image
          src={settings.hero_bg_url}
          alt={`Suasana sekolah ${settings.class_name}`}
          fill
          priority
          fetchPriority="high"
          quality={55}
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/10 to-black/65" />
      </div>

      {/* Layer 2: Massive Display Typography behind Cutout (Reveals on Scroll) */}
      <div
        id="hero-text-layer"
        className="pointer-events-none absolute inset-0 z-20 flex select-none flex-col items-center justify-center px-4 text-center opacity-0 will-change-transform"
      >
        <p className="mb-3 font-mono text-xs tracking-wide text-white/90 drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]">
          {settings.cohort_label} · Arsip Murid
        </p>
        <h1 className="font-serif text-[13vw] font-medium leading-[0.9] tracking-[-0.03em] text-white drop-shadow-[0_8px_32px_rgba(0,0,0,0.5)] sm:text-[11.5vw] md:text-[10.5vw]">
          {settings.class_name}
        </h1>
      </div>

      {/* Layer 3: Class Group Cutout Foreground (Full-bleed pixel-aligned with Layer 1) */}
      <div
        id="hero-cutout-layer"
        className="pointer-events-none absolute inset-0 z-30 flex items-end justify-center will-change-transform"
      >
        {settings.hero_cutout_url ? (
          cutoutReady ? (
            <Image
              src={settings.hero_cutout_url}
              alt={`Foto bersama murid ${settings.class_name}`}
              fill
              loading="eager"
              quality={75}
              unoptimized={settings.hero_cutout_url.toLowerCase().endsWith(".png")}
              sizes="100vw"
              className="object-cover object-center"
            />
          ) : null
        ) : (
          <svg
            viewBox="0 0 1200 540"
            className="h-[52vh] w-full max-w-5xl object-contain drop-shadow-[0_20px_45px_rgba(0,0,0,0.45)] sm:h-[60vh] md:h-[66vh]"
            aria-label={`Siluet foto bersama murid ${settings.class_name}`}
          >
            <defs>
              <linearGradient id="cutoutDark" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#27272A" />
                <stop offset="100%" stopColor="#09090B" />
              </linearGradient>
              <linearGradient id="cutoutLight" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F4F4F5" />
                <stop offset="100%" stopColor="#D4D4D8" />
              </linearGradient>
            </defs>
            <g opacity="0.92">
              <circle cx="260" cy="215" r="34" fill="#3F3F46" />
              <path d="M200 540 C200 320 215 265 260 265 C305 265 320 320 320 540 Z" fill="url(#cutoutDark)" />
              <circle cx="380" cy="195" r="36" fill="#27272A" />
              <path d="M315 540 C315 305 332 248 380 248 C428 248 445 305 445 540 Z" fill="url(#cutoutLight)" />
              <circle cx="515" cy="182" r="38" fill="#18181B" />
              <path d="M445 540 C445 295 465 236 515 236 C565 236 585 295 585 540 Z" fill="url(#cutoutDark)" />
              <circle cx="675" cy="186" r="38" fill="#27272A" />
              <path d="M605 540 C605 298 625 240 675 240 C725 240 745 298 745 540 Z" fill="url(#cutoutLight)" />
              <circle cx="815" cy="200" r="36" fill="#3F3F46" />
              <path d="M750 540 C750 310 768 252 815 252 C862 252 880 310 880 540 Z" fill="url(#cutoutDark)" />
              <circle cx="940" cy="220" r="34" fill="#27272A" />
              <path d="M880 540 C880 325 895 270 940 270 C985 270 1000 325 1000 540 Z" fill="url(#cutoutLight)" />
            </g>
            <g>
              <circle cx="325" cy="285" r="37" fill="#18181B" />
              <path d="M250 540 C250 385 272 338 325 338 C378 338 400 385 400 540 Z" fill="#18181B" />
              <circle cx="465" cy="272" r="39" fill="#27272A" />
              <path d="M385 540 C385 372 410 326 465 326 C520 326 545 372 545 540 Z" fill="#C2410C" />
              <circle cx="600" cy="264" r="41" fill="#09090B" />
              <path d="M518 540 C518 365 545 318 600 318 C655 318 682 365 682 540 Z" fill="#18181B" />
              <circle cx="740" cy="274" r="39" fill="#27272A" />
              <path d="M662 540 C662 375 686 328 740 328 C794 328 818 375 818 540 Z" fill="#F59E0B" />
              <circle cx="875" cy="290" r="37" fill="#18181B" />
              <path d="M800 540 C800 388 822 342 875 342 C928 342 950 388 950 540 Z" fill="#18181B" />
            </g>
          </svg>
        )}
      </div>

      {/* Layer 4: Editorial Yearbook Frame (Reveals on Scroll) */}
      <div
        id="hero-frame-layer"
        className="pointer-events-none absolute inset-4 z-40 flex flex-col justify-between rounded-[24px] border border-white/40 p-5 opacity-0 will-change-transform sm:inset-7 sm:rounded-[28px] sm:p-8 md:inset-10"
      >
        <div className="flex items-center justify-between font-mono text-xs text-white/95">
          <span className="rounded-md bg-black/45 px-2.5 py-1 backdrop-blur-md">
            Arsip Buku Tahunan · {settings.class_name}
          </span>
          <span className="tabular rounded-md bg-black/45 px-2.5 py-1 backdrop-blur-md">
            {displayStudents} Murid · 1 Cerita
          </span>
        </div>

        <div className="pointer-events-auto flex flex-col items-center justify-between gap-4 pb-20 sm:flex-row sm:pb-6">
          <p className="max-w-md rounded-xl bg-black/45 px-4 py-2.5 text-center text-xs leading-relaxed text-white/95 backdrop-blur-md sm:text-left sm:text-sm">
            {settings.hero_tagline}
          </p>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => scrollTo("#timeline")}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-xs font-medium text-zinc-950 transition-transform duration-200 hover:scale-[1.02] hover:bg-zinc-200 sm:text-sm"
            >
              <span>Jelajahi timeline</span>
              <ArrowDownRight className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollTo("#galeri")}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/25 bg-black/50 px-5 py-2.5 text-xs font-medium text-white backdrop-blur-md transition-colors hover:border-white/60 sm:text-sm"
            >
              <span>Buka galeri</span>
            </button>
          </div>
        </div>
      </div>

      {/* Calm Scroll Cue (No bounce loop) */}
      <div
        id="hero-scroll-cue"
        className="pointer-events-none absolute bottom-24 left-1/2 z-40 -translate-x-1/2"
      >
        <span className="rounded-md border border-white/15 bg-black/45 px-3 py-1.5 font-mono text-[11px] text-white/90 backdrop-blur-sm">
          Gulir untuk membuka bingkai
        </span>
      </div>
    </section>
  );
}
