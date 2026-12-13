"use client";

import React, {
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  forwardRef,
  useCallback,
} from "react";
import type { SiteSettings } from "@/types/database";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";

export interface CurvedPreloaderHandle {
  replay: () => void;
}

interface CurvedPreloaderProps {
  settings: SiteSettings;
  onlyOncePerSession?: boolean;
}

const SESSION_KEY = "xii-kartini-8-preloader-seen";
const FLAT_PATH = "M0,0 L1440,0 L1440,0 Q720,0 0,0 Z";

const easeInOutQuad = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const easeInQuad = (t: number) => t * t;
const easeOutQuad = (t: number) => 1 - (1 - t) * (1 - t);
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOutQuart = (t: number) =>
  t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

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
        // ignore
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

      window.scrollTo(0, 0);
      stop();

      const blockScroll = (e: Event) => e.preventDefault();
      window.addEventListener("wheel", blockScroll, { passive: false });
      window.addEventListener("touchmove", blockScroll, { passive: false });

      const heroVisuals = Array.from(
        document.querySelectorAll<HTMLElement>("#hero-bg-layer, #hero-cutout-layer")
      );
      heroVisuals.forEach((el) => {
        el.style.transformOrigin = "center center";
        el.style.transform = "scale(1.06)";
      });

      curtain.style.transform = "translate3d(0, 0%, 0)";
      content.style.opacity = "1";
      content.style.transform = "translate3d(0, 0px, 0)";
      barEl.style.transform = "scaleX(0)";
      curveEl.setAttribute("d", FLAT_PATH);

      let currentPhraseIdx = 0;
      let phraseSwapAt = 0;
      phraseEl.textContent = phrases[0];

      // Zero-dependency 60fps rAF choreography (avoids loading 72KB GSAP before LCP!)
      // Phase 1: 0–1500ms counter & kinetic phrases (each phrase readable ~375ms) | Phase 2: 1600–1840ms content exit | Phase 3/4: 1800–2550ms liquid wipe + Hero zoom
      const P1_END = 1500;
      const P2_START = 1600;
      const P2_DUR = 240;
      const EXIT_START = 1800;
      const WIPE_DUR = 750;
      const TOTAL_MS = EXIT_START + WIPE_DUR;

      let startTs = 0;
      let rafId = 0;

      const tick = (now: number) => {
        if (!startTs) startTs = now;
        const elapsed = now - startTs;

        // Phase 1: Counter + Progress Bar + Kinetic Phrase Swaps
        const p1 = easeInOutQuad(clamp01(elapsed / P1_END));
        const pct = Math.round(p1 * 100);
        counterEl.textContent = String(pct).padStart(2, "0");
        barEl.style.transform = `scaleX(${p1.toFixed(4)})`;

        const nextIdx = Math.min(phrases.length - 1, Math.floor(p1 * phrases.length));
        if (nextIdx !== currentPhraseIdx) {
          currentPhraseIdx = nextIdx;
          phraseSwapAt = now;
          phraseEl.textContent = phrases[nextIdx];
        }
        if (phraseSwapAt > 0) {
          const sp = easeOutCubic(clamp01((now - phraseSwapAt) / 280));
          phraseEl.style.opacity = sp.toFixed(3);
          phraseEl.style.transform = `translate3d(0, ${((1 - sp) * 18).toFixed(1)}px, 0)`;
        }

        // Phase 2: Content Exit
        if (elapsed >= P2_START) {
          const p2 = easeInQuad(clamp01((elapsed - P2_START) / P2_DUR));
          content.style.opacity = (1 - p2).toFixed(3);
          content.style.transform = `translate3d(0, ${(-18 * p2).toFixed(1)}px, 0)`;
        }

        // Phase 3 & 4: Curved Liquid Wipe + Hero Entrance
        if (elapsed >= EXIT_START) {
          const we = clamp01((elapsed - EXIT_START) / WIPE_DUR);
          const wipeY = -120 * easeInOutQuart(we);
          curtain.style.transform = `translate3d(0, ${wipeY.toFixed(2)}%, 0)`;

          const bend =
            we < 0.5 ? easeInQuad(we * 2) * 220 : (1 - easeOutQuad((we - 0.5) * 2)) * 220;
          curveEl.setAttribute("d", `M0,0 L1440,0 L1440,0 Q720,${bend.toFixed(1)} 0,0 Z`);

          const heroP = easeOutCubic(clamp01((elapsed - (EXIT_START + 80)) / 680));
          const heroScale = 1.06 - 0.06 * heroP;
          heroVisuals.forEach((el) => {
            el.style.transform = `scale(${heroScale.toFixed(4)})`;
          });
        }

        if (elapsed < TOTAL_MS) {
          rafId = requestAnimationFrame(tick);
        } else {
          window.removeEventListener("wheel", blockScroll);
          window.removeEventListener("touchmove", blockScroll);
          heroVisuals.forEach((el) => {
            el.style.transform = "";
          });
          try {
            sessionStorage.setItem(SESSION_KEY, "1");
          } catch {
            // ignore
          }
          setVisible(false);
          start();
        }
      };

      rafId = requestAnimationFrame(tick);

      return () => {
        cancelAnimationFrame(rafId);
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
              <span className="h-2 w-2 animate-pulse rounded-full bg-amber-400" />
              <span>{topLabel}</span>
            </span>
            <span className="text-zinc-400">{settings.cohort_label.toUpperCase()}</span>
          </div>

          {/* Row 2: Center Kinetic Phrases */}
          <div className="flex flex-col items-center justify-center text-center">
            <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.22em] text-amber-400/90 sm:text-xs">
              {centerLabel}
            </p>
            <div className="flex h-14 items-center justify-center overflow-hidden sm:h-20 md:h-24">
              <span
                ref={phraseRef}
                className="block whitespace-nowrap font-serif text-3xl italic leading-none text-[#FAFAFA] sm:text-6xl md:text-7xl"
              >
                {phrases[0]}
              </span>
            </div>
          </div>

          {/* Row 3: Counter & Hairline Progress Bar */}
          <div className="space-y-4">
            <div className="flex items-end justify-between gap-4">
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-zinc-400 sm:text-xs">
                {bottomLabel}
              </span>
              <div className="w-36 text-right font-serif text-5xl italic leading-none tabular-nums sm:w-52 sm:text-7xl">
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
          className="pointer-events-none absolute top-full left-0 h-[140px] w-full fill-[#09090B] sm:h-[220px]"
        >
          <path ref={curvePathRef} d={FLAT_PATH} />
        </svg>
      </div>
    );
  }
);
