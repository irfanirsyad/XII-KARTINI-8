"use client";

import React, { useEffect, useImperativeHandle, useMemo, useRef, useState, forwardRef, useCallback } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { SiteSettings } from "@/types/database";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";

gsap.registerPlugin(ScrollTrigger);

export interface CurvedPreloaderHandle {
  replay: () => void;
}

interface CurvedPreloaderProps {
  settings: SiteSettings;
  onlyOncePerSession?: boolean;
}

const SESSION_KEY = "xii-kartini-8-preloader-seen";
const FLAT_PATH = "M0,0 L1440,0 L1440,0 Q720,0 0,0 Z";
const CURVED_PATH = "M0,0 L1440,0 L1440,0 Q720,220 0,0 Z";

export const CurvedPreloader = forwardRef<CurvedPreloaderHandle, CurvedPreloaderProps>(
  function CurvedPreloader({ settings, onlyOncePerSession = false }, ref) {
    const enabled = settings.preloader_enabled ?? true;
    const topLabel = settings.preloader_top_label || "ARSIP KENANGAN";
    const centerLabel = settings.preloader_center_label || "MEMUAT RUANG CERITA";
    const bottomLabel = settings.preloader_bottom_label || "MENYIAPKAN BINGKAI HERO";
    const phrasesKey = settings.preloader_phrases?.join("||") ?? "";
    const phrases = useMemo(
      () =>
        settings.preloader_phrases && settings.preloader_phrases.length > 0
          ? settings.preloader_phrases
          : ["36 Murid.", "120+ Momen.", "1 Keluarga.", `${settings.class_name}.`],
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [phrasesKey, settings.class_name]
    );

    const { stop, start } = useSmoothScroll();
    const [visible, setVisible] = useState(enabled);
    const [runId, setRunId] = useState(0);

    const curtainRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);
    const phraseRef = useRef<HTMLSpanElement>(null);
    const counterRef = useRef<HTMLSpanElement>(null);
    const barRef = useRef<HTMLDivElement>(null);
    const curvePathRef = useRef<SVGPathElement>(null);

    const replay = useCallback(() => {
      try {
        sessionStorage.removeItem(SESSION_KEY);
      } catch {
        // ignore storage errors
      }
      setVisible(true);
      setRunId((n) => n + 1);
    }, []);

    useImperativeHandle(ref, () => ({ replay }), [replay]);

    useEffect(() => {
      if (!enabled || !visible) return;

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const saveData = Boolean(
        (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
      );
      if (reduced || saveData) {
        setVisible(false);
        return;
      }

      if (onlyOncePerSession && runId === 0) {
        try {
          if (sessionStorage.getItem(SESSION_KEY) === "1") {
            setVisible(false);
            return;
          }
        } catch {
          // ignore
        }
      }

      const curtain = curtainRef.current;
      const content = contentRef.current;
      const phraseEl = phraseRef.current;
      const counterEl = counterRef.current;
      const barEl = barRef.current;
      const curveEl = curvePathRef.current;
      if (!curtain || !content || !phraseEl || !counterEl || !barEl || !curveEl) return;

      // Keep document scrollable height intact for GSAP ScrollTrigger while locking scroll via Lenis + wheel guard
      window.scrollTo(0, 0);
      stop();

      const blockScroll = (e: Event) => e.preventDefault();
      window.addEventListener("wheel", blockScroll, { passive: false });
      window.addEventListener("touchmove", blockScroll, { passive: false });

      const ctx = gsap.context(() => {
        gsap.set(curtain, { yPercent: 0, display: "flex", pointerEvents: "auto" });
        gsap.set(content, { opacity: 1, y: 0 });
        gsap.set(barEl, { scaleX: 0 });
        curveEl.setAttribute("d", FLAT_PATH);

        // Phase 4 prep: keep Hero BG & Cutout pixel-locked together while animating in
        const heroVisuals = document.querySelectorAll("#hero-bg-layer, #hero-cutout-layer");
        if (heroVisuals.length) {
          gsap.set(heroVisuals, { scale: 1.08, transformOrigin: "center center" });
        }

        const progressObj = { val: 0 };
        let currentPhraseIdx = 0;
        phraseEl.textContent = phrases[0];

        const tl = gsap.timeline({
          onComplete: () => {
            window.removeEventListener("wheel", blockScroll);
            window.removeEventListener("touchmove", blockScroll);
            if (heroVisuals.length) gsap.set(heroVisuals, { clearProps: "scale" });
            try {
              sessionStorage.setItem(SESSION_KEY, "1");
            } catch {
              // ignore
            }
            setVisible(false);
            start();
            requestAnimationFrame(() => ScrollTrigger.refresh());
          },
        });

        // Phase 1 — Loading & Kinetic Counter (1.35s for crisp LCP)
        tl.to(
          progressObj,
          {
            val: 100,
            duration: 1.35,
            ease: "power2.inOut",
            onUpdate: () => {
              const p = Math.round(progressObj.val);
              counterEl.textContent = String(p).padStart(2, "0");

              const nextIdx = Math.min(
                phrases.length - 1,
                Math.floor((progressObj.val / 100) * phrases.length)
              );
              if (nextIdx !== currentPhraseIdx) {
                currentPhraseIdx = nextIdx;
                phraseEl.textContent = phrases[nextIdx];
                gsap.fromTo(
                  phraseEl,
                  { y: 26, opacity: 0 },
                  { y: 0, opacity: 1, duration: 0.35, ease: "power3.out", overwrite: "auto" }
                );
              }
            },
          },
          0
        );

        tl.to(
          barEl,
          {
            scaleX: 1,
            duration: 1.35,
            ease: "power2.inOut",
          },
          0
        );

        // Phase 2 — Content Exit
        tl.to(
          content,
          {
            opacity: 0,
            y: -24,
            duration: 0.4,
            ease: "power2.in",
          },
          "+=0.15"
        );

        // Phase 3 — Curved Liquid Curtain Exit
        tl.addLabel("exit", "-=0.1");

        tl.to(
          curveEl,
          {
            attr: { d: CURVED_PATH },
            duration: 0.45,
            ease: "power2.in",
          },
          "exit"
        );

        tl.to(
          curtain,
          {
            yPercent: -120,
            duration: 0.95,
            ease: "power4.inOut",
          },
          "exit"
        );

        tl.to(
          curveEl,
          {
            attr: { d: FLAT_PATH },
            duration: 0.45,
            ease: "power2.out",
          },
          "exit+=0.45"
        );

        // Phase 4 — Synchronized Hero Entrance
        if (heroVisuals.length) {
          tl.to(
            heroVisuals,
            {
              scale: 1,
              duration: 0.85,
              ease: "power3.out",
            },
            "exit+=0.15"
          );
        }
      }, curtainRef);

      return () => {
        ctx.revert();
        window.removeEventListener("wheel", blockScroll);
        window.removeEventListener("touchmove", blockScroll);
        start();
      };
    }, [enabled, visible, runId, onlyOncePerSession, phrases, stop, start]);

    if (!enabled || !visible) return null;

    return (
      <div
        ref={curtainRef}
        aria-label="Memuat halaman"
        role="status"
        className="fixed inset-0 z-[100] flex select-none flex-col bg-[#09090B] text-[#FAFAFA] will-change-transform"
      >
        {/* Subtle Film Grain Overlay (Desktop only — Checklist #17) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden opacity-[0.05] md:block"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
          }}
        />

        {/* Preloader Inner Content */}
        <div
          ref={contentRef}
          className="relative z-10 flex h-full w-full flex-col justify-between p-6 sm:p-10 md:p-14"
        >
          {/* Row 1: Header Meta */}
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em] sm:text-xs">
            <span className="inline-flex items-center gap-2.5 text-zinc-200">
              <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
              <span>{topLabel}</span>
            </span>
            <span className="text-zinc-400">{settings.cohort_label.toUpperCase()}</span>
          </div>

          {/* Row 2: Center Kinetic Phrases */}
          <div className="flex flex-col items-center justify-center text-center">
            <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.22em] text-amber-400/90 sm:text-xs">
              {centerLabel}
            </p>
            <div className="overflow-hidden py-2">
              <span
                ref={phraseRef}
                className="block font-serif text-4xl italic leading-tight text-[#FAFAFA] sm:text-6xl md:text-7xl"
              >
                {phrases[0]}
              </span>
            </div>
          </div>

          {/* Row 3: Counter & Hairline Progress Bar */}
          <div className="space-y-4">
            <div className="flex items-end justify-between gap-4">
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-zinc-500 sm:text-xs">
                {bottomLabel}
              </span>
              <div className="font-serif text-5xl italic leading-none tabular-nums sm:text-7xl">
                <span ref={counterRef}>00</span>
                <span className="ml-0.5 text-amber-400">%</span>
              </div>
            </div>

            <div className="h-[2px] w-full overflow-hidden bg-zinc-800">
              <div
                ref={barRef}
                className="h-full w-full origin-left scale-x-0 bg-gradient-to-r from-orange-500 via-amber-400 to-yellow-200 will-change-transform"
              />
            </div>
          </div>
        </div>

        {/* Curved Liquid SVG Wipe */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 220"
          preserveAspectRatio="none"
          className="pointer-events-none absolute left-0 top-full h-[140px] w-full fill-[#09090B] sm:h-[220px]"
        >
          <path ref={curvePathRef} d={FLAT_PATH} />
        </svg>
      </div>
    );
  }
);
