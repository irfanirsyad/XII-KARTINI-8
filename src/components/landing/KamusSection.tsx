"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { KamusEntry } from "@/types/database";
import DecryptedText from "@/components/DecryptedText";
import SpotlightCard from "@/components/SpotlightCard";
import { useTheme } from "@/components/providers/ThemeProvider";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function KamusSection({ entries }: { entries: KamusEntry[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const { theme } = useTheme();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // Desktop: Fan-out / Stacked Deck Spread
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.from(".kamus-deck-card", {
          y: 48,
          opacity: 0,
          rotate: (i) => (i % 2 === 0 ? -2.2 : 2.2),
          scale: 0.95,
          stagger: 0.08,
          ease: "none",
          scrollTrigger: {
            trigger: "#kamus-grid",
            start: "top 88%",
            end: "bottom 78%",
            scrub: 0.8,
          },
        });
      });

      // Mobile / Tablet: Clean fade-rise
      mm.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.from(".kamus-deck-card", {
          y: 28,
          opacity: 0,
          stagger: 0.06,
          duration: 0.55,
          ease: "power2.out",
          scrollTrigger: {
            trigger: "#kamus-grid",
            start: "top 88%",
            once: true,
          },
        });
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="kamus"
      ref={sectionRef}
      className="cv-auto relative z-40 -mt-6 overflow-hidden rounded-t-[28px] border-t border-border-hairline bg-surface py-20 md:rounded-t-[40px] md:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        <div className="mb-12 max-w-2xl space-y-2">
          <p className="text-sm font-medium text-accent-solid">Kamus kelas</p>
          <h2 className="text-3xl font-medium tracking-[-0.02em] text-text-primary sm:text-5xl">
            Istilah yang hanya kita pahami
          </h2>
        </div>

        <div id="kamus-grid" className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {entries.map((entry) => (
            <div key={entry.id} className="kamus-deck-card">
              <SpotlightCard
                theme={theme}
                spotlightColor={theme === "dark" ? "#f59e0b" : "#c2410c"}
                intensity={0.12}
                borderGlow={0.2}
                className="flex h-full flex-col justify-between space-y-4 rounded-[20px] border border-border-hairline bg-bg-main p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-serif text-2xl text-text-primary sm:text-3xl">
                    <DecryptedText
                      text={entry.term}
                      animateOn="view"
                      revealDirection="start"
                      sequential
                      speed={38}
                    />
                  </h3>
                  <span className="shrink-0 rounded-md border border-border-hairline bg-surface px-2 py-0.5 font-mono text-[11px] text-accent-solid">
                    {entry.category}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-text-secondary">{entry.definition}</p>
              </SpotlightCard>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
