"use client";

import React, { createContext, useContext, useEffect, useRef, useCallback } from "react";
import type Lenis from "lenis";

interface SmoothScrollContextValue {
  scrollTo: (target: string | number | HTMLElement) => void;
  stop: () => void;
  start: () => void;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  scrollTo: () => {},
  stop: () => {},
  start: () => {},
});

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    const saveData = Boolean(
      (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
    );

    // Checklist #7 & #29: Use native hardware scroll on touch devices, reduced-motion, or Save-Data
    if (reduced || isTouch || saveData) {
      return;
    }

    let cancelled = false;
    let cleanupTicker: (() => void) | null = null;

    Promise.all([import("lenis"), import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([{ default: LenisCtor }, { default: gsap }, { ScrollTrigger }]) => {
        if (cancelled) return;
        gsap.registerPlugin(ScrollTrigger);

        const lenis = new LenisCtor({
          duration: 1.05,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          smoothWheel: true,
        });
        lenisRef.current = lenis;

        lenis.on("scroll", ScrollTrigger.update);

        const tick = (time: number) => {
          lenis.raf(time * 1000);
        };
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);
        cleanupTicker = () => gsap.ticker.remove(tick);

        if (document.fonts) {
          document.fonts.ready.then(() => ScrollTrigger.refresh());
        }
      }
    );

    return () => {
      cancelled = true;
      cleanupTicker?.();
      lenisRef.current?.destroy();
      lenisRef.current = null;
    };
  }, []);

  const scrollTo = useCallback((target: string | number | HTMLElement) => {
    const performScroll = () => {
      if (lenisRef.current) {
        lenisRef.current.resize();
        lenisRef.current.scrollTo(target, { offset: 0, duration: 1.05 });
      } else if (typeof target === "string") {
        const el = document.querySelector(target);
        el?.scrollIntoView({ behavior: "smooth" });
      } else if (typeof target === "number") {
        window.scrollTo({ top: target, behavior: "smooth" });
      } else {
        target.scrollIntoView({ behavior: "smooth" });
      }
    };

    if (typeof window !== "undefined") {
      const ev = new CustomEvent("agy:mount-all-sections", { detail: { mountedAny: false } });
      window.dispatchEvent(ev);
      if (ev.detail.mountedAny) {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            import("gsap/ScrollTrigger").then(({ ScrollTrigger }) => {
              ScrollTrigger.refresh();
              performScroll();
            });
          });
        });
        return;
      }
    }

    performScroll();
  }, []);

  const stop = useCallback(() => {
    lenisRef.current?.stop();
  }, []);

  const start = useCallback(() => {
    lenisRef.current?.start();
  }, []);

  return (
    <SmoothScrollContext.Provider value={{ scrollTo, stop, start }}>
      {children}
    </SmoothScrollContext.Provider>
  );
}

export function useSmoothScroll() {
  return useContext(SmoothScrollContext);
}
