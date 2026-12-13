"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import type { LandingDataBundle } from "@/types/database";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import { CurvedPreloader } from "@/components/landing/CurvedPreloader";
import { HeroSection } from "@/components/landing/HeroSection";

const FloatingDockNav = dynamic(
  () => import("@/components/landing/FloatingDockNav").then((m) => m.FloatingDockNav),
  { ssr: false }
);
const AboutSection = dynamic(
  () => import("@/components/landing/AboutSection").then((m) => m.AboutSection),
  { loading: () => <div className="min-h-[620px] bg-surface" /> }
);

let refreshRaf = 0;
function scheduleScrollTriggerRefresh() {
  if (typeof window === "undefined") return;
  cancelAnimationFrame(refreshRaf);
  refreshRaf = requestAnimationFrame(() => {
    import("gsap/ScrollTrigger").then(({ ScrollTrigger }) => {
      ScrollTrigger.refresh();
    });
  });
}

function DeferredSection({
  id,
  minHeight,
  bgClass,
  readyToObserve,
  children,
}: {
  id: string;
  minHeight: string;
  bgClass: string;
  readyToObserve: boolean;
  children: React.ReactNode;
}) {
  const [mounted, setMounted] = useState(false);
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (mounted) {
      scheduleScrollTriggerRefresh();
      return;
    }

    const onForceMount = (e: Event) => {
      const ce = e as CustomEvent<{ mountedAny?: boolean }>;
      if (ce.detail) ce.detail.mountedAny = true;
      setMounted(true);
    };
    window.addEventListener("agy:mount-all-sections", onForceMount);

    if (!readyToObserve) {
      return () => {
        window.removeEventListener("agy:mount-all-sections", onForceMount);
      };
    }

    const el = hostRef.current;
    let observer: IntersectionObserver | null = null;
    if (el && "IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (entry?.isIntersecting) {
            setMounted(true);
            observer?.disconnect();
          }
        },
        { rootMargin: "750px 0px" }
      );
      observer.observe(el);
    } else {
      setMounted(true);
    }

    return () => {
      window.removeEventListener("agy:mount-all-sections", onForceMount);
      observer?.disconnect();
    };
  }, [mounted, readyToObserve]);

  if (mounted) return <>{children}</>;

  return <div id={id} ref={hostRef} aria-hidden="true" className={`${minHeight} w-full ${bgClass}`} />;
}

// Code-split heavy below-the-fold sections (WebGL2 OGL, DriftWall 3D, FlipCards, Audio, etc.)
const TimelineSection = dynamic(
  () => import("@/components/landing/TimelineSection").then((m) => m.TimelineSection),
  { loading: () => <div className="min-h-[680px] bg-subtle" /> }
);
const GallerySection = dynamic(
  () => import("@/components/landing/GallerySection").then((m) => m.GallerySection),
  { loading: () => <div className="h-screen bg-[#060010]" /> }
);
const StudentsSection = dynamic(
  () => import("@/components/landing/StudentsSection").then((m) => m.StudentsSection),
  { loading: () => <div className="min-h-[640px] bg-bg-main" /> }
);
const MemoriesSection = dynamic(
  () => import("@/components/landing/MemoriesSection").then((m) => m.MemoriesSection),
  { loading: () => <div className="min-h-[480px] bg-subtle" /> }
);
const AwardsSection = dynamic(
  () => import("@/components/landing/AwardsSection").then((m) => m.AwardsSection),
  { loading: () => <div className="min-h-[520px] bg-surface" /> }
);
const StructureSection = dynamic(
  () => import("@/components/landing/StructureSection").then((m) => m.StructureSection),
  { loading: () => <div className="min-h-[520px] bg-bg-main" /> }
);
const SoundtrackSection = dynamic(
  () => import("@/components/landing/SoundtrackSection").then((m) => m.SoundtrackSection),
  { loading: () => <div className="min-h-[480px] bg-subtle" /> }
);
const KamusSection = dynamic(
  () => import("@/components/landing/KamusSection").then((m) => m.KamusSection),
  { loading: () => <div className="min-h-[480px] bg-surface" /> }
);
const CapsuleSection = dynamic(
  () => import("@/components/landing/CapsuleSection").then((m) => m.CapsuleSection),
  { loading: () => <div className="min-h-[480px] bg-bg-main" /> }
);
const FooterSection = dynamic(
  () => import("@/components/landing/FooterSection").then((m) => m.FooterSection),
  { loading: () => <div className="min-h-[360px] bg-[#09090B]" /> }
);

export function LandingExperience({ data }: { data: LandingDataBundle }) {
  const [dockReady, setDockReady] = useState(false);
  const [readyToObserve, setReadyToObserve] = useState(false);

  useEffect(() => {
    let t2 = 0;
    const t = window.setTimeout(() => {
      import("@/components/landing/FloatingDockNav").then(() => {
        t2 = window.setTimeout(() => setDockReady(true), 60);
      });
    }, 1520);
    let unlocked = false;
    const unlock = () => {
      if (unlocked) return;
      unlocked = true;
      setReadyToObserve(true);
      cleanup();
    };
    const onScroll = () => {
      if (window.scrollY > 4) unlock();
    };
    const cleanup = () => {
      window.removeEventListener("wheel", unlock);
      window.removeEventListener("touchstart", unlock);
      window.removeEventListener("keydown", unlock);
      window.removeEventListener("scroll", onScroll);
    };
    window.addEventListener("wheel", unlock, { passive: true });
    window.addEventListener("touchstart", unlock, { passive: true });
    window.addEventListener("keydown", unlock, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(t);
      window.clearTimeout(t2);
      cleanup();
    };
  }, []);

  return (
    <SmoothScrollProvider>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[120] focus:rounded-xl focus:bg-accent-solid focus:px-4 focus:py-2.5 focus:text-xs focus:font-medium focus:text-accent-foreground focus:shadow-lg"
      >
        Lewati ke konten utama
      </a>
      <CurvedPreloader settings={data.settings} />
      <main id="main-content">
        <HeroSection settings={data.settings} studentCount={data.students.length} />
        <DeferredSection id="tentang" minHeight="min-h-[620px]" bgClass="bg-surface" readyToObserve={readyToObserve}>
          <AboutSection
            settings={data.settings}
            studentCount={data.students.length}
            galleryCount={data.gallery.length}
          />
        </DeferredSection>
        <DeferredSection id="timeline" minHeight="min-h-[680px]" bgClass="bg-subtle" readyToObserve={readyToObserve}>
          <TimelineSection items={data.timeline} />
        </DeferredSection>
        <DeferredSection id="galeri" minHeight="h-screen" bgClass="bg-[#060010]" readyToObserve={readyToObserve}>
          <GallerySection items={data.gallery} />
        </DeferredSection>
        <DeferredSection id="anggota" minHeight="min-h-[640px]" bgClass="bg-bg-main" readyToObserve={readyToObserve}>
          <StudentsSection students={data.students} />
        </DeferredSection>
        <DeferredSection id="pesan" minHeight="min-h-[480px]" bgClass="bg-subtle" readyToObserve={readyToObserve}>
          <MemoriesSection
            initialMemories={data.memories}
            classNameLabel={data.settings.class_name}
          />
        </DeferredSection>
        <DeferredSection id="awards" minHeight="min-h-[520px]" bgClass="bg-surface" readyToObserve={readyToObserve}>
          <AwardsSection awards={data.awards} />
        </DeferredSection>
        <DeferredSection id="struktur" minHeight="min-h-[520px]" bgClass="bg-bg-main" readyToObserve={readyToObserve}>
          <StructureSection structure={data.structure} />
        </DeferredSection>
        <DeferredSection id="soundtrack" minHeight="min-h-[480px]" bgClass="bg-subtle" readyToObserve={readyToObserve}>
          <SoundtrackSection tracks={data.soundtrack} />
        </DeferredSection>
        <DeferredSection id="kamus" minHeight="min-h-[480px]" bgClass="bg-surface" readyToObserve={readyToObserve}>
          <KamusSection entries={data.kamus} />
        </DeferredSection>
        <DeferredSection id="capsule" minHeight="min-h-[480px]" bgClass="bg-bg-main" readyToObserve={readyToObserve}>
          <CapsuleSection capsules={data.capsules} reunionAt={data.settings.reunion_at} />
        </DeferredSection>
        <DeferredSection id="footer" minHeight="min-h-[360px]" bgClass="bg-[#09090B]" readyToObserve={readyToObserve}>
          <FooterSection settings={data.settings} />
        </DeferredSection>
      </main>
      {dockReady ? <FloatingDockNav /> : null}
    </SmoothScrollProvider>
  );
}
