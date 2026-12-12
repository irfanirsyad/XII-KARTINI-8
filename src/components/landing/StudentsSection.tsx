"use client";

import React, { useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Search, RotateCw } from "lucide-react";
import type { Student } from "@/types/database";
import FlipCard from "@/components/FlipCard";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function StudentsSection({ students }: { students: Student[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.role.toLowerCase().includes(q) ||
        s.nickname.toLowerCase().includes(q)
    );
  }, [students, query]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const items = gsap.utils.toArray<HTMLElement>(".student-card-slot");
        if (items.length) {
          gsap.set(items, { opacity: 0, y: 40, scale: 0.95 });
          ScrollTrigger.batch(items, {
            start: "top 88%",
            once: true,
            onEnter: (batch) => {
              gsap.to(batch, {
                opacity: 1,
                y: 0,
                scale: 1,
                duration: 0.7,
                stagger: { each: 0.06, from: "start" },
                ease: "power3.out",
                clearProps: "scale",
              });
            },
          });
        }
      });

      // Desktop-only Staggered Column Parallax + subtle velocity skew
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const evenCols = sectionRef.current?.querySelectorAll(
          '.student-card-slot[data-col="1"], .student-card-slot[data-col="3"]'
        );
        if (evenCols && evenCols.length) {
          gsap.fromTo(
            evenCols,
            { yPercent: 5 },
            {
              yPercent: -5,
              ease: "none",
              scrollTrigger: {
                trigger: "#student-grid",
                start: "top bottom",
                end: "bottom top",
                scrub: 1,
              },
            }
          );
        }

        const gridEl = sectionRef.current?.querySelector("#student-grid");
        if (gridEl) {
          const quickSkew = gsap.quickTo(gridEl, "skewY", { duration: 0.35, ease: "power2.out" });
          ScrollTrigger.create({
            trigger: "#student-grid",
            start: "top bottom",
            end: "bottom top",
            onUpdate: (self) => {
              const skew = gsap.utils.clamp(-1.8, 1.8, self.getVelocity() / 900);
              quickSkew(skew);
            },
          });
        }
      });
    },
    { scope: sectionRef, dependencies: [filtered.length] }
  );

  return (
    <section
      id="anggota"
      ref={sectionRef}
      className="relative z-40 -mt-8 rounded-t-[28px] border-t border-border-hairline bg-bg-main py-20 shadow-[0_-24px_70px_rgba(0,0,0,0.35)] md:rounded-t-[40px] md:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <p className="text-sm font-medium text-accent-solid">Anggota kelas</p>
              <span className="tabular rounded-md border border-border-hairline bg-surface px-2 py-0.5 font-mono text-xs text-text-muted">
                {filtered.length} murid
              </span>
            </div>
            <h2 className="text-3xl font-medium tracking-[-0.02em] text-text-primary sm:text-5xl">
              Wajah dan karakter kita
            </h2>
            <p className="text-sm text-text-secondary">
              Klik atau geser kartu ke samping untuk membalik ke sisi candid.
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
              strokeWidth={1.6}
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama atau peran"
              aria-label="Cari anggota kelas"
              className="min-h-[44px] w-full rounded-xl border border-border-hairline bg-surface pl-10 pr-4 text-sm text-text-primary placeholder:text-text-muted focus:border-accent-solid focus:outline-none"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-border-hairline bg-surface py-12 text-center text-sm text-text-muted">
            Tidak ada murid yang cocok dengan kata kunci “{query}”.
          </div>
        ) : (
          <div
            id="student-grid"
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
          >
            {filtered.map((s, idx) => (
              <div
                key={s.id}
                data-col={idx % 4}
                className="student-card-slot w-full will-change-transform"
              >
                <FlipCard
                  width="100%"
                  height={390}
                  radius={20}
                  flipOnClick
                  draggable
                  tilt
                  tiltMax={10}
                  glare
                  glareOpacity={0.2}
                  hoverScale={1.015}
                  background="#1c1c20"
                  color="#fafafa"
                  className="w-full"
                  front={
                    <div className="relative h-full w-full overflow-hidden rounded-[20px] border border-white/10">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={s.formal_photo_url}
                        alt={s.name}
                        loading="lazy"
                        decoding="async"
                        draggable={false}
                        className="h-full w-full object-cover"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
                      <div className="pointer-events-none absolute inset-x-3.5 top-3.5 flex items-center justify-between">
                        <span className="tabular rounded-md bg-black/55 px-2 py-0.5 font-mono text-[11px] text-white/90 backdrop-blur-md">
                          No. {String(s.absen_no).padStart(2, "0")}
                        </span>
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-black/45 text-white/90 backdrop-blur-md">
                          <RotateCw className="h-3.5 w-3.5" strokeWidth={1.6} />
                        </span>
                      </div>
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 p-5 text-white">
                        <p className="mb-1 font-mono text-xs text-amber-300">{s.role}</p>
                        <h3 className="font-serif text-2xl leading-tight">{s.name}</h3>
                        {s.nickname && (
                          <p className="mt-1 text-xs text-zinc-300">{s.nickname}</p>
                        )}
                      </div>
                    </div>
                  }
                  back={
                    <div className="flex h-full w-full flex-col justify-between rounded-[20px] border border-zinc-700/70 bg-zinc-900 p-4 text-zinc-100">
                      <div className="relative h-44 overflow-hidden rounded-xl border border-white/10 bg-zinc-950">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={s.candid_photo_url}
                          alt={`${s.name} candid`}
                          loading="lazy"
                          decoding="async"
                          draggable={false}
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute left-2.5 top-2.5 rounded-md bg-black/65 px-2 py-0.5 font-mono text-[10px] text-amber-300 backdrop-blur-md">
                          Sisi candid
                        </span>
                      </div>
                      <div className="space-y-1.5 py-2">
                        <p className="font-mono text-xs text-amber-400">
                          {s.role}
                          {s.nickname ? ` · ${s.nickname}` : ""}
                        </p>
                        <h3 className="font-serif text-2xl leading-tight text-white">{s.name}</h3>
                        {s.quote && (
                          <p className="text-xs leading-relaxed text-zinc-300">“{s.quote}”</p>
                        )}
                      </div>
                      <div className="flex items-center justify-between border-t border-zinc-800 pt-2.5 font-mono text-[11px]">
                        <span className="text-amber-300">{s.instagram || "XII Kartini 8"}</span>
                        <span className="text-zinc-400">Balik kartu</span>
                      </div>
                    </div>
                  }
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
