"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { SiteSettings } from "@/types/database";
import CountUp from "@/components/CountUp";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function AboutSection({
  settings,
  studentCount,
  galleryCount,
}: {
  settings: SiteSettings;
  studentCount: number;
  galleryCount: number;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const words = settings.manifesto_text.trim().split(/\s+/);
  const totalStudents = settings.total_students_override ?? studentCount;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.to(".manifesto-word", {
          color: "var(--text-primary)",
          stagger: 0.05,
          ease: "none",
          scrollTrigger: {
            trigger: "#manifesto-wrap",
            start: "top 82%",
            end: "bottom 48%",
            scrub: true,
          },
        });

        gsap.from(".about-stat-card", {
          y: 36,
          opacity: 0,
          scale: 0.96,
          stagger: 0.08,
          ease: "none",
          scrollTrigger: {
            trigger: "#about-stats-grid",
            start: "top 90%",
            end: "bottom 75%",
            scrub: 0.75,
          },
        });
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="tentang"
      ref={sectionRef}
      className="relative z-20 overflow-hidden rounded-t-[28px] border-t border-border-hairline bg-surface py-20 shadow-[0_-20px_50px_rgba(0,0,0,0.08)] md:rounded-t-[40px] md:py-28"
    >
      <div className="mx-auto max-w-7xl space-y-16 px-4 sm:px-8 lg:px-12">
        <div className="space-y-4">
          <p className="text-sm font-medium text-accent-solid">Tentang kelas</p>
          <div id="manifesto-wrap" className="max-w-5xl">
            <p className="text-2xl font-medium leading-[1.3] tracking-[-0.02em] text-text-primary sm:text-4xl lg:text-[44px]">
              {words.map((word, idx) => (
                <span key={`${word}-${idx}`} className="manifesto-word mr-[0.28em]">
                  {word}
                </span>
              ))}
            </p>
          </div>
        </div>

        {/* Asymmetric Editorial Stat Rhythm (1 Featured Wide + 3 Compact) */}
        <div
          id="about-stats-grid"
          className="grid grid-cols-2 gap-4 lg:grid-cols-12 lg:gap-5"
        >
          <div className="about-stat-card col-span-2 flex flex-col justify-between rounded-[20px] border border-border-hairline bg-bg-main p-6 lg:col-span-5">
            <div className="flex items-baseline justify-between">
              <span className="tabular font-serif text-5xl text-accent-solid sm:text-7xl">
                <CountUp to={totalStudents} duration={1.4} />
              </span>
              <span className="font-mono text-xs text-text-muted">{settings.cohort_label}</span>
            </div>
            <div className="mt-6 space-y-1 border-t border-border-hairline pt-4">
              <p className="text-sm font-medium text-text-primary">Murid & karakter</p>
              <p className="text-xs text-text-secondary">
                Tercatat utuh dalam buku tahunan digital {settings.class_name}.
              </p>
            </div>
          </div>

          <div className="about-stat-card flex flex-col justify-between rounded-[20px] border border-border-hairline bg-bg-main p-6 lg:col-span-3">
            <span className="tabular font-serif text-4xl text-text-primary sm:text-6xl">
              {settings.total_moments_label || `${galleryCount}+`}
            </span>
            <p className="mt-4 text-xs text-text-muted">Momen terabadikan</p>
          </div>

          <div className="about-stat-card flex flex-col justify-between rounded-[20px] border border-border-hairline bg-bg-main p-6 lg:col-span-2">
            <span className="font-serif text-4xl text-accent-solid sm:text-6xl">∞</span>
            <p className="mt-4 text-xs text-text-muted">Inside jokes</p>
          </div>

          <div className="about-stat-card flex flex-col justify-between rounded-[20px] border border-border-hairline bg-bg-main p-6 lg:col-span-2">
            <span className="tabular font-serif text-4xl text-text-primary sm:text-6xl">
              <CountUp to={1} duration={0.8} />
            </span>
            <p className="mt-4 text-xs text-text-muted">Keluarga besar</p>
          </div>
        </div>
      </div>
    </section>
  );
}
