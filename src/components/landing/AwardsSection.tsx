"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Shield, Zap, Laugh, AlarmClock, Heart, Camera, Award } from "lucide-react";
import type { ClassAward } from "@/types/database";
import SpotlightCard from "@/components/SpotlightCard";
import TiltedCard from "@/components/TiltedCard";
import { useTheme } from "@/components/providers/ThemeProvider";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const ICON_MAP: Record<string, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  shield: Shield,
  zap: Zap,
  laugh: Laugh,
  "alarm-clock": AlarmClock,
  heart: Heart,
  camera: Camera,
  award: Award,
};

export function AwardsSection({ awards }: { awards: ClassAward[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const { theme } = useTheme();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // Desktop: compact 2-row bento scrubbed lift
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.from(".award-bento-item", {
          y: 44,
          opacity: 0,
          scale: 0.96,
          stagger: 0.08,
          ease: "none",
          scrollTrigger: {
            trigger: "#awards-bento",
            start: "top 88%",
            end: "bottom 76%",
            scrub: 0.75,
          },
        });
      });

      // Mobile & Tablet: instant per-card batch reveal so no card stays invisible
      mm.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", () => {
        const cards = gsap.utils.toArray<HTMLElement>(".award-bento-item");
        gsap.set(cards, { opacity: 0, y: 20 });
        ScrollTrigger.batch(cards, {
          start: "top 94%",
          once: true,
          onEnter: (batch) => {
            gsap.to(batch, {
              opacity: 1,
              y: 0,
              duration: 0.45,
              stagger: 0.06,
              ease: "power2.out",
              overwrite: "auto",
            });
          },
        });
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="awards"
      ref={sectionRef}
      className="relative z-40 -mt-6 overflow-hidden rounded-t-[28px] border-t border-border-hairline bg-surface py-20 md:rounded-t-[40px] md:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        <div className="mb-12 max-w-2xl space-y-2">
          <p className="text-sm font-medium text-accent-solid">Class awards</p>
          <h2 className="text-3xl font-medium tracking-[-0.02em] text-text-primary sm:text-5xl">
            Nominasi paling ikonik di kelas
          </h2>
        </div>

        {/* Asymmetric Editorial Bento Grid — Zero gradient shiny-text */}
        <div id="awards-bento" className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {awards.map((a) => {
            const Icon = ICON_MAP[a.icon_name] ?? Award;

            if (a.is_featured) {
              return (
                <div key={a.id} className="award-bento-item sm:col-span-2 lg:col-span-2">
                  <TiltedCard
                    containerHeight="100%"
                    containerWidth="100%"
                    imageWidth="100%"
                    imageHeight="100%"
                    rotateAmplitude={6}
                    scaleOnHover={1.01}
                    glare={0.14}
                    radius={20}
                    className="h-full min-h-[220px] w-full"
                  >
                    <div className="flex h-full min-h-[210px] flex-col justify-between rounded-[20px] border border-border-hairline bg-bg-main p-6 sm:p-7">
                      <div className="flex items-center justify-between gap-4">
                        <span className="rounded-md bg-accent-soft px-2.5 py-1 font-mono text-xs font-medium text-accent-solid">
                          {a.category}
                        </span>
                        <Icon className="h-4 w-4 text-text-muted" strokeWidth={1.6} />
                      </div>
                      <div className="mt-6 space-y-2">
                        <h3 className="font-serif text-3xl text-text-primary sm:text-4xl">
                          {a.winner_name}
                        </h3>
                        <p className="max-w-xl text-sm leading-relaxed text-text-secondary">
                          {a.reason}
                        </p>
                      </div>
                    </div>
                  </TiltedCard>
                </div>
              );
            }

            return (
              <div key={a.id} className="award-bento-item">
                <SpotlightCard
                  theme={theme}
                  spotlightColor={theme === "dark" ? "#f59e0b" : "#c2410c"}
                  intensity={0.14}
                  borderGlow={0.25}
                  className="flex h-full min-h-[210px] flex-col justify-between rounded-[20px] border border-border-hairline bg-bg-main p-6"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-xs font-medium text-accent-solid">
                      {a.category}
                    </span>
                    <Icon className="h-4 w-4 text-text-muted" strokeWidth={1.6} />
                  </div>
                  <div className="mt-6 space-y-2">
                    <h3 className="font-serif text-3xl text-text-primary">{a.winner_name}</h3>
                    <p className="text-sm leading-relaxed text-text-secondary">{a.reason}</p>
                  </div>
                </SpotlightCard>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
