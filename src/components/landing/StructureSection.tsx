"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { OrgMember } from "@/types/database";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function StructureSection({ structure }: { structure: OrgMember[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const inti = structure.filter((o) => o.tier === "inti");
  const seksi = structure.filter((o) => o.tier === "seksi");

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // Desktop: alternating slide-in + tracing line
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.from(".org-row-card", {
          x: (i) => (i % 2 === 0 ? -24 : 24),
          opacity: 0,
          stagger: 0.07,
          ease: "none",
          scrollTrigger: {
            trigger: "#org-list-wrap",
            start: "top 88%",
            end: "bottom 75%",
            scrub: 0.75,
          },
        });

        gsap.fromTo(
          "#org-trace-line",
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            transformOrigin: "top center",
            scrollTrigger: {
              trigger: "#org-list-wrap",
              start: "top 78%",
              end: "bottom 65%",
              scrub: 0.8,
            },
          }
        );
      });

      // Mobile & Tablet: instant per-card batch reveal so cards appear right as they enter view
      mm.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", () => {
        const cards = gsap.utils.toArray<HTMLElement>(".org-row-card");
        gsap.set(cards, { opacity: 0, y: 18 });
        ScrollTrigger.batch(cards, {
          start: "top 95%",
          once: true,
          onEnter: (batch) => {
            gsap.to(batch, {
              opacity: 1,
              y: 0,
              duration: 0.42,
              stagger: 0.05,
              ease: "power2.out",
              overwrite: "auto",
            });
          },
        });
      });
    },
    { scope: sectionRef }
  );

  const renderGroup = (title: string, items: OrgMember[]) => (
    <div className="space-y-3">
      <p className="font-mono text-xs text-text-muted">{title}</p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {items.map((o) => (
          <div
            key={o.id}
            className="org-row-card rounded-2xl border border-border-hairline bg-surface p-5 transition-colors hover:border-accent-solid/40"
          >
            <p className="font-mono text-xs text-accent-solid">{o.role_title}</p>
            <h3 className="mt-1.5 text-base font-medium text-text-primary">{o.member_name}</h3>
            <p className="mt-1 text-xs leading-relaxed text-text-secondary">{o.duty}</p>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <section
      id="struktur"
      ref={sectionRef}
      className="relative z-40 -mt-6 rounded-t-[28px] border-t border-border-hairline bg-bg-main py-20 md:rounded-t-[40px] md:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        {/* Split-Screen Sticky Layout on Desktop */}
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="space-y-3 lg:sticky lg:top-24">
              <p className="text-sm font-medium text-accent-solid">Struktur kelas</p>
              <h2 className="text-3xl font-medium tracking-[-0.02em] text-text-primary sm:text-5xl">
                Pengurus di balik layar
              </h2>
              <p className="text-sm leading-relaxed text-text-secondary">
                Susunan pengurus murid yang menjaga jadwal piket, kas kelas, dokumentasi, sampai acara
                angkatan tetap berjalan.
              </p>
            </div>
          </div>

          <div id="org-list-wrap" className="relative space-y-8 pl-6 lg:col-span-8">
            {/* Scroll-linked Vertical Tracing Connector Line */}
            <div
              className="absolute bottom-2 left-0 top-2 w-px bg-border-hairline"
              aria-hidden="true"
            />
            <div
              id="org-trace-line"
              className="absolute bottom-2 left-0 top-2 w-px bg-accent-solid"
              aria-hidden="true"
            />

            {inti.length > 0 && renderGroup("Pengurus inti", inti)}
            {seksi.length > 0 && renderGroup("Seksi bidang", seksi)}
          </div>
        </div>
      </div>
    </section>
  );
}
