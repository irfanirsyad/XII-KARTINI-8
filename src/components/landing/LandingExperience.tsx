"use client";

import React from "react";
import type { LandingDataBundle } from "@/types/database";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import { FloatingDockNav } from "@/components/landing/FloatingDockNav";
import { CurvedPreloader } from "@/components/landing/CurvedPreloader";
import { HeroSection } from "@/components/landing/HeroSection";
import { AboutSection } from "@/components/landing/AboutSection";
import { TimelineSection } from "@/components/landing/TimelineSection";
import { GallerySection } from "@/components/landing/GallerySection";
import { StudentsSection } from "@/components/landing/StudentsSection";
import { MemoriesSection } from "@/components/landing/MemoriesSection";
import { AwardsSection } from "@/components/landing/AwardsSection";
import { StructureSection } from "@/components/landing/StructureSection";
import { SoundtrackSection } from "@/components/landing/SoundtrackSection";
import { KamusSection } from "@/components/landing/KamusSection";
import { CapsuleSection } from "@/components/landing/CapsuleSection";
import { FooterSection } from "@/components/landing/FooterSection";

export function LandingExperience({ data }: { data: LandingDataBundle }) {
  return (
    <SmoothScrollProvider>
      <CurvedPreloader settings={data.settings} />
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
