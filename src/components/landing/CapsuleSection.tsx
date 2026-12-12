"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Mail, Lock } from "lucide-react";
import type { TimeCapsule } from "@/types/database";
import Counter from "@/components/Counter";
import FlipCard from "@/components/FlipCard";

gsap.registerPlugin(ScrollTrigger, useGSAP);

function computeCountdown(targetIso: string) {
  const diff = Math.max(0, new Date(targetIso).getTime() - Date.now());
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff / 3600000) % 24),
    mins: Math.floor((diff / 60000) % 60),
    secs: Math.floor((diff / 1000) % 60),
  };
}

export function CapsuleSection({
  capsules,
  reunionAt,
}: {
  capsules: TimeCapsule[];
  reunionAt: string;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const [cd, setCd] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });
  const [isTouch, setIsTouch] = useState(false);

  useEffect(() => {
    setIsTouch(window.matchMedia("(pointer: coarse)").matches);
    const update = () => setCd(computeCountdown(reunionAt));
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [reunionAt]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.from(".capsule-envelope", {
          clipPath: "inset(14% 0% 0% 0% round 20px)",
          y: 36,
          opacity: 0,
          stagger: 0.09,
          ease: "none",
          scrollTrigger: {
            trigger: "#capsule-grid",
            start: "top 88%",
            end: "bottom 78%",
            scrub: 0.75,
          },
        });
      });

      mm.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", () => {
        const cards = gsap.utils.toArray<HTMLElement>(".capsule-envelope");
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

  const units = [
    { label: "Hari", value: cd.days, minDigits: 4, accent: true },
    { label: "Jam", value: cd.hours, minDigits: 2, accent: false },
    { label: "Menit", value: cd.mins, minDigits: 2, accent: false },
    { label: "Detik", value: cd.secs, minDigits: 2, accent: false },
  ];

  return (
    <section
      id="capsule"
      ref={sectionRef}
      className="relative z-40 -mt-6 overflow-hidden rounded-t-[28px] border-t border-border-hairline bg-bg-main py-20 md:rounded-t-[40px] md:py-28"
    >
      <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="space-y-2">
            <p className="text-sm font-medium text-accent-solid">Time capsule</p>
            <h2 className="text-3xl font-medium tracking-[-0.02em] text-text-primary sm:text-5xl">
              Surat untuk masa depan
            </h2>
          </div>

          {/* Rolling Mechanical Reunion Countdown (React Bits Counter) */}
          <div className="grid grid-cols-4 gap-2 sm:flex sm:items-center sm:gap-3">
            {units.map((u) => (
              <div
                key={u.label}
                className="flex min-w-[68px] flex-col items-center rounded-2xl border border-border-hairline bg-surface px-3 py-2.5"
              >
                <Counter
                  value={u.value}
                  minDigits={u.minDigits}
                  fontSize={20}
                  fontWeight={600}
                  tabular
                  className={
                    u.accent ? "font-mono text-accent-solid" : "font-mono text-text-primary"
                  }
                />
                <span className="mt-1 font-mono text-[10px] text-text-muted">{u.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div id="capsule-grid" className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {capsules.map((c) => (
            <div key={c.id} className="capsule-envelope">
              <FlipCard
                width="100%"
                height={264}
                radius={20}
                flipOnClick={!c.is_locked}
                draggable={!c.is_locked}
                tilt={!isTouch}
                tiltMax={8}
                glare={!isTouch}
                glareOpacity={0.14}
                shadow={!isTouch}
                hoverScale={isTouch ? 1 : 1.01}
                background="var(--surface)"
                color="var(--text-primary)"
                className="w-full"
                front={
                  <div className="flex h-full w-full flex-col justify-between rounded-[20px] border border-border-hairline bg-surface p-6 text-text-primary">
                    <div className="flex items-center justify-between">
                      <span className="tabular font-mono text-xs text-accent-solid">
                        {c.is_locked ? `Tersegel · ${c.target_year}` : `Target · ${c.target_year}`}
                      </span>
                      {c.is_locked ? (
                        <Lock className="h-4 w-4 text-accent-solid" strokeWidth={1.6} />
                      ) : (
                        <Mail className="h-4 w-4 text-text-muted" strokeWidth={1.6} />
                      )}
                    </div>

                    <div className="space-y-1">
                      <h3 className="font-serif text-2xl leading-snug">{c.front_title}</h3>
                      <p className="font-mono text-xs text-text-muted">Dari {c.author_name}</p>
                    </div>

                    <p className="font-mono text-[11px] text-text-secondary">
                      {c.is_locked ? "Dibuka saat reuni akbar" : "Ketuk kartu untuk membaca"}
                    </p>
                  </div>
                }
                back={
                  <div className="flex h-full w-full flex-col justify-between rounded-[20px] border border-accent-solid/50 bg-zinc-900 p-6 text-zinc-100">
                    <span className="font-mono text-xs text-amber-400">
                      Surat dari {c.author_name}
                    </span>
                    <p className="text-sm leading-relaxed text-zinc-200">“{c.letter_content}”</p>
                    <span className="font-mono text-[11px] text-zinc-400">
                      Ketuk untuk menutup
                    </span>
                  </div>
                }
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
