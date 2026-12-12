"use client";

import React from "react";
import dynamic from "next/dynamic";
import type { LandingDataBundle } from "@/types/database";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import { FloatingDockNav } from "@/components/landing/FloatingDockNav";
import { CurvedPreloader } from "@/components/landing/CurvedPreloader";
import { HeroSection } from "@/components/landing/HeroSection";
import { AboutSection } from "@/components/landing/AboutSection";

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
  return (
    <SmoothScrollProvider>
      <CurvedPreloader settings={data.settings} onlyOncePerSession />
      <main>
        <HeroSection settings={data.settings} studentCount={data.students.length} />
        <AboutSection
          settings={data.settings}
          studentCount={data.students.length}
          galleryCount={data.gallery.length}
        />
        <TimelineSection items={data.timeline} />
        <GallerySection items={data.gallery} />
        <StudentsSection students={data.students} />
        <MemoriesSection
          initialMemories={data.memories}
          classNameLabel={data.settings.class_name}
        />
        <AwardsSection awards={data.awards} />
        <StructureSection structure={data.structure} />
        <SoundtrackSection tracks={data.soundtrack} />
        <KamusSection entries={data.kamus} />
        <CapsuleSection capsules={data.capsules} reunionAt={data.settings.reunion_at} />
        <FooterSection settings={data.settings} />
      </main>
      <FloatingDockNav />
    </SmoothScrollProvider>
  );
}
