"use client";

import React, { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowUp, FolderDown, Lock } from "lucide-react";
import type { SiteSettings } from "@/types/database";
import ScrollFloat from "@/components/ScrollFloat";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function FooterSection({ settings }: { settings: SiteSettings }) {
  const footerRef = useRef<HTMLElement>(null);
  const { scrollTo } = useSmoothScroll();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("#footer-curtain-inner", {
          yPercent: -22,
          opacity: 0.3,
          ease: "none",
          scrollTrigger: {
            trigger: footerRef.current,
            start: "top bottom",
            end: "top 35%",
            scrub: true,
          },
        });
      });
    },
    { scope: footerRef }
  );

  return (
    <footer
      id="footer"
      ref={footerRef}
      className="relative z-50 -mt-8 overflow-hidden rounded-t-[28px] border-t border-zinc-800 bg-[#09090B] py-20 pb-36 text-zinc-100 md:rounded-t-[40px]"
    >
      <div
        id="footer-curtain-inner"
        className="mx-auto max-w-5xl space-y-7 px-4 text-center will-change-transform sm:px-8"
      >
        <p className="font-mono text-xs text-amber-400">
          {settings.class_name} · {settings.cohort_label}
        </p>

        <ScrollFloat
          containerClassName="mx-auto"
          textClassName="font-serif text-4xl leading-tight text-zinc-50 sm:text-6xl"
          splitBy="words"
          stagger={0.04}
        >
          {`“${settings.footer_quote}”`}
        </ScrollFloat>

        <p className="mx-auto max-w-lg text-sm leading-relaxed text-zinc-400">
          {settings.footer_note}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => scrollTo("#hero")}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-zinc-950 transition-colors hover:bg-zinc-200"
          >
            <ArrowUp className="h-4 w-4" strokeWidth={1.6} />
            <span>Kembali ke atas</span>
          </button>

          {settings.raw_archive_url && settings.raw_archive_url.startsWith("#") ? (
            <button
              type="button"
              onClick={() => scrollTo(settings.raw_archive_url || "#galeri")}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-5 py-2.5 text-sm font-medium text-zinc-200 transition-colors hover:border-amber-400"
            >
              <FolderDown className="h-4 w-4 text-amber-400" strokeWidth={1.6} />
              <span>Arsip foto</span>
            </button>
          ) : (
            <a
              href={settings.raw_archive_url || "#galeri"}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-5 py-2.5 text-sm font-medium text-zinc-200 transition-colors hover:border-amber-400"
            >
              <FolderDown className="h-4 w-4 text-amber-400" strokeWidth={1.6} />
              <span>Arsip foto raw</span>
            </a>
          )}
        </div>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-zinc-800/80 pt-8 text-xs text-zinc-500 sm:flex-row">
          <p>
            Dibuat oleh murid {settings.class_name} · {settings.cohort_label}
          </p>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-zinc-500 transition-colors hover:text-zinc-300"
          >
            <Lock className="h-3.5 w-3.5" />
            <span>Portal pengurus</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
