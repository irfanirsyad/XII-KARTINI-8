"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import type { GalleryItem } from "@/types/database";
import DriftWall, { type DriftWallItem } from "@/components/DriftWall";
import FadeContent from "@/components/FadeContent";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function GallerySection({ items }: { items: GalleryItem[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const { stop, start } = useSmoothScroll();
  const [hovered, setHovered] = useState<GalleryItem | null>(null);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [metrics, setMetrics] = useState({ columns: 7, tileWidth: 188, tileHeight: 126 });
  const [isTouch, setIsTouch] = useState(false);

  useEffect(() => {
    setIsTouch(window.matchMedia("(pointer: coarse)").matches);
    const update = () => {
      const w = window.innerWidth;
      if (w < 640) setMetrics({ columns: 3, tileWidth: 144, tileHeight: 100 });
      else if (w < 1024) setMetrics({ columns: 5, tileWidth: 168, tileHeight: 114 });
      else setMetrics({ columns: 7, tileWidth: 188, tileHeight: 126 });
    };
    update();
    window.addEventListener("resize", update, { passive: true });
    return () => window.removeEventListener("resize", update);
  }, []);

  useEffect(() => {
    if (lightboxIdx === null) {
      start();
      return;
    }
    stop();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      else if (e.key === "ArrowLeft")
        setLightboxIdx((cur) => (cur === null ? null : (cur - 1 + items.length) % items.length));
      else if (e.key === "ArrowRight")
        setLightboxIdx((cur) => (cur === null ? null : (cur + 1) % items.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, items.length, start, stop]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.to("#gallery-wall-stage", {
          scale: 0.9,
          opacity: 0.3,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "+=100%",
            pin: true,
            pinSpacing: false,
            scrub: true,
            invalidateOnRefresh: true,
          },
        });
      });
    },
    { scope: sectionRef }
  );

  const wallItems: DriftWallItem[] = useMemo(
    () =>
      items.map((g) => ({
        image: g.image_url,
        title: g.title,
      })),
    [items]
  );

  const handleSelectTile = (tile: DriftWallItem) => {
    const idx = items.findIndex((g) => g.image_url === tile.image && g.title === tile.title);
    setLightboxIdx(idx >= 0 ? idx : 0);
  };

  const handleHoverTile = (tile: DriftWallItem | null) => {
    if (!tile) {
      setHovered(null);
      return;
    }
    const found = items.find((g) => g.image_url === tile.image && g.title === tile.title) ?? null;
    setHovered(found);
  };

  const activeLightbox = lightboxIdx !== null ? items[lightboxIdx] : null;

  return (
    <>
      {/* STRICT PRD CONSTRAINT: Fullscreen Overlapping Dark DriftWall, NO Header, NO Filter Tabs */}
      <section
        id="galeri"
        ref={sectionRef}
        aria-label="Galeri Arsip Foto Kelas"
        className="relative z-30 h-screen w-full overflow-hidden rounded-t-[28px] bg-[#060010] shadow-[0_-24px_70px_rgba(0,0,0,0.55)] md:rounded-t-[40px]"
      >
        <div id="gallery-wall-stage" className="h-full w-full">
          <DriftWall
            items={wallItems}
            columns={metrics.columns}
            tileWidth={metrics.tileWidth}
            tileHeight={metrics.tileHeight}
            gap={12}
            radius={18}
            tilt={16}
            turn={-14}
            perspective={1200}
            depth={120}
            speed={38}
            variance={0.65}
            parallax={isTouch ? 0 : 0.55}
            lift={isTouch ? 24 : 60}
            fade={0.6}
            dim={0.55}
            grayscale
            overlayColor="#060010"
            onSelect={handleSelectTile}
            onHoverItem={handleHoverTile}
          />
        </div>

        {/* Single Quiet Floating Caption Bar */}
        <div className="pointer-events-none absolute bottom-20 left-1/2 z-20 flex max-w-[92vw] -translate-x-1/2 items-center gap-2.5 rounded-xl border border-white/15 bg-black/65 px-4 py-2 text-white backdrop-blur-md">
          <span className="shrink-0 font-mono text-[11px] text-amber-400">
            {hovered ? `${hovered.tag} · ${hovered.date_label}` : "Galeri arsip"}
          </span>
          <span className="text-white/25" aria-hidden="true">
            |
          </span>
          <span className="truncate text-xs font-medium sm:text-sm">
            {hovered ? hovered.title : "Klik foto mana pun untuk memperjelas"}
          </span>
        </div>
      </section>

      {/* Lightbox Modal (Click outside or Esc to close) */}
      {activeLightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeLightbox.title}
          onClick={() => setLightboxIdx(null)}
          className="fixed inset-0 z-[100] flex cursor-zoom-out items-center justify-center bg-black/92 p-4 sm:p-8"
        >
          <button
            type="button"
            aria-label="Tutup lightbox"
            onClick={() => setLightboxIdx(null)}
            className="fixed right-4 top-4 z-20 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/20 sm:right-6 sm:top-6"
          >
            <X className="h-5 w-5" />
          </button>

          <button
            type="button"
            aria-label="Foto sebelumnya"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIdx((cur) =>
                cur === null ? null : (cur - 1 + items.length) % items.length
              );
            }}
            className="fixed left-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/20 sm:left-6"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <button
            type="button"
            aria-label="Foto berikutnya"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIdx((cur) => (cur === null ? null : (cur + 1) % items.length));
            }}
            className="fixed right-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/20 sm:right-6"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          <FadeContent
            trigger="mount"
            duration={0.3}
            blur={false}
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 flex max-h-[90vh] max-w-5xl cursor-default flex-col items-center"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeLightbox.image_url}
              alt={activeLightbox.title}
              width={activeLightbox.width || 1200}
              height={activeLightbox.height || 800}
              decoding="async"
              className="max-h-[72vh] w-auto max-w-full rounded-2xl border border-white/15 bg-black object-contain shadow-2xl"
            />
            <div className="mt-4 max-w-2xl space-y-1.5 px-3 text-center text-white">
              <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-xs text-zinc-400">
                <span className="rounded-md bg-amber-400/15 px-2 py-0.5 text-amber-300">
                  {activeLightbox.tag}
                </span>
                <span>{activeLightbox.date_label}</span>
                <span>·</span>
                <span>{activeLightbox.location}</span>
              </div>
              <h3 className="font-serif text-2xl sm:text-3xl">{activeLightbox.title}</h3>
              <p className="text-xs leading-relaxed text-zinc-300 sm:text-sm">
                {activeLightbox.story}
              </p>
            </div>
          </FadeContent>
        </div>
      )}
    </>
  );
}
