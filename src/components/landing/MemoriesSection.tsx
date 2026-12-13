"use client";

import React, { useRef, useState, useTransition } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { PenLine, X } from "lucide-react";
import type { WallMemory, MemoryCategory } from "@/types/database";
import ScrollVelocity from "@/components/ScrollVelocity";
import Magnet from "@/components/Magnet";
import { submitMemoryNote } from "@/lib/actions/public";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function MemoriesSection({
  initialMemories,
  classNameLabel,
}: {
  initialMemories: WallMemory[];
  classNameLabel: string;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const { stop, start } = useSmoothScroll();
  const [memories, setMemories] = useState<WallMemory[]>(initialMemories);
  const [modalOpen, setModalOpen] = useState(false);
  const [author, setAuthor] = useState("");
  const [category, setCategory] = useState<MemoryCategory>("PERPISAHAN");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const row1 = memories.filter((m) => m.row_group === 1);
  const row2 = memories.filter((m) => m.row_group === 2);
  const safeRow1 = row1.length ? row1 : memories;
  const safeRow2 = row2.length ? row2 : memories;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const r1 = sectionRef.current?.querySelector("#wall-row-1");
        const r2 = sectionRef.current?.querySelector("#wall-row-2");
        if (!r1 || !r2) return;

        const t1 = gsap.to(r1, { xPercent: -50, ease: "none", duration: 30, repeat: -1, paused: true });
        const t2 = gsap.fromTo(
          r2,
          { xPercent: -50 },
          { xPercent: 0, ease: "none", duration: 34, repeat: -1, paused: true }
        );

        let resetTween: gsap.core.Tween | null = null;
        ScrollTrigger.create({
          trigger: sectionRef.current,
          start: "top bottom",
          end: "bottom top",
          onEnter: () => {
            t1.play();
            t2.play();
          },
          onEnterBack: () => {
            t1.play();
            t2.play();
          },
          onLeave: () => {
            t1.pause();
            t2.pause();
          },
          onLeaveBack: () => {
            t1.pause();
            t2.pause();
          },
          onUpdate: (self) => {
            const boost = gsap.utils.clamp(-3, 3, self.getVelocity() / 550);
            const scale = 1 + Math.abs(boost);
            const dir = boost < 0 ? -1 : 1;
            t1.timeScale(scale * dir);
            t2.timeScale(scale * dir);
            resetTween?.kill();
            resetTween = gsap.to([t1, t2], {
              timeScale: 1,
              duration: 0.8,
              ease: "power2.out",
            });
          },
        });

        const pause = () => {
          t1.pause();
          t2.pause();
        };
        const resume = () => {
          t1.resume();
          t2.resume();
        };

        r1.addEventListener("mouseenter", pause);
        r1.addEventListener("mouseleave", resume);
        r2.addEventListener("mouseenter", pause);
        r2.addEventListener("mouseleave", resume);

        return () => {
          r1.removeEventListener("mouseenter", pause);
          r1.removeEventListener("mouseleave", resume);
          r2.removeEventListener("mouseenter", pause);
          r2.removeEventListener("mouseleave", resume);
        };
      });
    },
    { scope: sectionRef, dependencies: [memories.length] }
  );

  const openModal = () => {
    setFeedback(null);
    setModalOpen(true);
    stop();
  };

  const closeModal = () => {
    setModalOpen(false);
    start();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await submitMemoryNote({
        author_name: author,
        category,
        message,
        website: honeypot,
      });
      setFeedback({ ok: res.ok, text: res.message });
      if (res.ok) {
        if (res.message.includes("Mode demo lokal")) {
          setMemories((prev) => [
            {
              id: `local-${Date.now()}`,
              author_name: author,
              category,
              message,
              status: "approved",
              row_group: 1,
              created_at: new Date().toISOString(),
              reviewed_at: null,
            },
            ...prev,
          ]);
        }
        setAuthor("");
        setMessage("");
        setTimeout(() => closeModal(), 1600);
      }
    });
  };

  const renderCard = (m: WallMemory, key: string) => (
    <article
      key={key}
      className="w-80 shrink-0 rounded-2xl border border-border-hairline bg-surface p-5 sm:w-96"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-text-primary">{m.author_name}</span>
        <span className="rounded-md bg-accent-soft px-2 py-0.5 font-mono text-[11px] text-accent-solid">
          {m.category}
        </span>
      </div>
      <p className="text-sm leading-relaxed text-text-secondary">“{m.message}”</p>
    </article>
  );

  return (
    <>
      <section
        id="pesan"
        ref={sectionRef}
        className="relative z-40 -mt-6 overflow-hidden rounded-t-[28px] border-t border-border-hairline bg-subtle py-20 md:rounded-t-[40px] md:py-28"
      >
        {/* Subtle Kinetic Typography Strip (React Bits ScrollVelocity — Decorative) */}
        <div aria-hidden="true" className="pointer-events-none mb-10 select-none opacity-25">
          <ScrollVelocity
            texts={[`${classNameLabel} · Wall of Memories · Catatan Sebelum Berpisah ·`]}
            velocity={35}
            className="font-serif text-3xl text-text-primary sm:text-5xl"
          />
        </div>

        <div className="mx-auto mb-12 max-w-7xl px-4 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="space-y-2">
              <p className="text-sm font-medium text-accent-solid">Wall of memories</p>
              <h2 className="text-3xl font-medium tracking-[-0.02em] text-text-primary sm:text-5xl">
                Pesan sebelum berpisah
              </h2>
            </div>
            <Magnet padding={32} magnetStrength={4}>
              <button
                type="button"
                onClick={openModal}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-accent-solid px-5 py-2.5 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90"
              >
                <PenLine className="h-4 w-4" strokeWidth={1.6} />
                <span>Tulis pesan</span>
              </button>
            </Magnet>
          </div>
        </div>

        <div className="space-y-4">
          <div className="overflow-hidden">
            <div id="wall-row-1" className="marquee-track">
              {safeRow1.map((m, i) => renderCard(m, `r1a-${m.id}-${i}`))}
              {safeRow1.map((m, i) => renderCard(m, `r1b-${m.id}-${i}`))}
            </div>
          </div>
          <div className="overflow-hidden">
            <div id="wall-row-2" className="marquee-track">
              {safeRow2.map((m, i) => renderCard(m, `r2a-${m.id}-${i}`))}
              {safeRow2.map((m, i) => renderCard(m, `r2b-${m.id}-${i}`))}
            </div>
          </div>
        </div>
      </section>

      {/* Modal Tulis Pesan */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Tulis pesan kenangan"
          onClick={closeModal}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-5 rounded-[20px] border border-border-hairline bg-surface p-6 sm:p-8"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-2xl text-text-primary">Tulis pesan kenangan</h3>
              <button
                type="button"
                aria-label="Tutup modal"
                onClick={closeModal}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-text-muted hover:bg-subtle hover:text-text-primary"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Honeypot field */}
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                className="hidden"
                aria-hidden="true"
              />

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-text-secondary">Nama atau panggilan</span>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Raka"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-border-hairline bg-bg-main px-3.5 text-sm text-text-primary focus:border-accent-solid focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-text-secondary">Kategori</span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as MemoryCategory)}
                  className="min-h-[44px] w-full rounded-xl border border-border-hairline bg-bg-main px-3.5 text-sm text-text-primary focus:border-accent-solid focus:outline-none"
                >
                  <option value="PERPISAHAN">Perpisahan</option>
                  <option value="INSIDE JOKE">Inside joke</option>
                  <option value="HARAPAN">Harapan</option>
                </select>
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-text-secondary">Pesan untuk teman sekelas</span>
                <textarea
                  rows={3}
                  required
                  placeholder="Tulis pesan singkat atau kenangan terbaikmu"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full resize-none rounded-xl border border-border-hairline bg-bg-main p-3.5 text-sm text-text-primary focus:border-accent-solid focus:outline-none"
                />
              </label>

              {feedback && (
                <p
                  className={
                    feedback.ok
                      ? "text-xs text-emerald-600 dark:text-emerald-400"
                      : "text-xs text-red-600 dark:text-red-400"
                  }
                >
                  {feedback.text}
                </p>
              )}

              <button
                type="submit"
                disabled={isPending}
                className="min-h-[44px] w-full rounded-xl bg-accent-solid text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {isPending ? "Mengirim..." : "Kirim ke dinding kenangan"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
