"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { TimelinePhase } from "@/types/database";
import FlexCarousel, { type FlexCarouselItem } from "@/components/FlexCarousel";
import BlurText from "@/components/BlurText";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type BendPreset = "liquid" | "ribbon" | "vortex" | "arch";

const PRESETS: { key: BendPreset; label: string }[] = [
  { key: "liquid", label: "Liquid" },
  { key: "ribbon", label: "Ribbon" },
  { key: "vortex", label: "Vortex" },
  { key: "arch", label: "Arch" },
];

export function TimelineSection({ items }: { items: TimelinePhase[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const [preset, setPreset] = useState<BendPreset>("liquid");
  const [activeIndex, setActiveIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check, { passive: true });
    return () => window.removeEventListener("resize", check);
  }, []);

  const carouselItems: FlexCarouselItem[] = useMemo(
    () =>
      items.map((item) => ({
        src: item.image_url,
        alt: item.title,
        title: item.title,
        subtitle: item.date_label,
      })),
    [items]
  );

  const active = items[activeIndex] ?? items[0];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("#timeline-stage", {
          clipPath: "inset(8% 4% 8% 4% round 20px)",
          opacity: 0.3,
          ease: "none",
          scrollTrigger: {
            trigger: "#timeline-stage",
            start: "top 90%",
            end: "top 48%",
            scrub: 0.75,
          },
        });

        gsap.fromTo(
          "#timeline-progress-line",
          { strokeDashoffset: 1000 },
          {
            strokeDashoffset: 0,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 75%",
              end: "bottom 65%",
              scrub: 0.8,
            },
          }
        );

        // Sticky overlapping base under DriftWall Gallery
        gsap.to(sectionRef.current, {
          scale: 0.95,
          opacity: 0.55,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "bottom bottom",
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

  if (!items.length) return null;

  return (
    <section
      id="timeline"
      ref={sectionRef}
      className="relative z-20 overflow-hidden border-t border-border-hairline bg-subtle py-20 md:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        <div className="mb-6 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="space-y-2">
            <p className="font-mono text-xs text-accent-solid">
              {String(activeIndex + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")} ·{" "}
              {active.phase_label}
            </p>
            <h2 className="text-3xl font-medium tracking-[-0.02em] text-text-primary sm:text-5xl">
              Timeline perjalanan kita
            </h2>
          </div>

          {/* Segmented Preset Switcher (Nested Radius, not floating pills) */}
          <div
            role="group"
            aria-label="Preset lensa carousel"
            className="inline-flex w-fit items-center gap-1 rounded-xl border border-border-hairline bg-surface p-1"
          >
            {PRESETS.map((p) => (
              <button
                key={p.key}
                type="button"
                onClick={() => setPreset(p.key)}
                className={cn(
                  "h-8 rounded-lg px-3 font-mono text-xs transition-colors",
                  preset === p.key
                    ? "bg-text-primary text-bg-main"
                    : "text-text-muted hover:text-text-primary"
                )}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* SVG Scroll Tracing Line */}
        <svg
          className="mb-4 h-2 w-full overflow-visible"
          viewBox="0 0 1000 2"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <line x1="0" y1="1" x2="1000" y2="1" stroke="var(--border-hairline)" strokeWidth="2" />
          <line
            id="timeline-progress-line"
            x1="0"
            y1="1"
            x2="1000"
            y2="1"
            stroke="var(--accent-solid)"
            strokeWidth="2"
            strokeDasharray="1000"
            strokeDashoffset="1000"
          />
        </svg>
      </div>

      {/* React Bits FlexCarousel WebGL2 Stage */}
      <div id="timeline-stage" className="relative h-[380px] w-full sm:h-[460px] md:h-[520px]">
        <FlexCarousel
          items={carouselItems}
          preset={preset}
          intro="rise"
          cardHeight={0.58}
          gap={16}
          radius={18}
          fit="landscape"
          focusOnClick
          captions
          captureWheel={false}
          dispersion={isMobile ? 0 : undefined}
          onChange={(idx) => setActiveIndex(idx)}
          className="h-full w-full"
        />
      </div>

      {/* Story Detail Card */}
      <div className="mx-auto mt-4 max-w-4xl px-4 sm:px-8">
        <div className="rounded-[20px] border border-border-hairline bg-surface p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-medium text-accent-solid">
                  {active.date_label}
                </span>
                {active.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md border border-border-hairline bg-bg-main px-2 py-0.5 text-[11px] text-text-secondary"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <BlurText
                key={active.id}
                text={active.title}
                animateBy="words"
                trigger="load"
                delay={45}
                className="font-serif text-2xl text-text-primary sm:text-3xl"
              />
              <p className="max-w-2xl text-sm leading-relaxed text-text-secondary">
                {active.description}
              </p>
            </div>

            <div className="tabular shrink-0 font-mono text-xs text-text-muted">
              Geser atau klik foto
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
