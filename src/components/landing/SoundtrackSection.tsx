"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Play, Pause, Volume2 } from "lucide-react";
import type { SoundtrackTrack } from "@/types/database";
import AnimatedList, { type AnimatedListEntry } from "@/components/AnimatedList";
import GlareHover from "@/components/GlareHover";
import { useTheme } from "@/components/providers/ThemeProvider";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function SoundtrackSection({ tracks }: { tracks: SoundtrackTrack[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const { theme } = useTheme();
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const htmlAudioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const synthTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const current = tracks[activeIdx] ?? tracks[0];

  const stopAll = () => {
    if (htmlAudioRef.current) {
      htmlAudioRef.current.pause();
    }
    if (synthTimerRef.current) {
      clearInterval(synthTimerRef.current);
      synthTimerRef.current = null;
    }
    setIsPlaying(false);
  };

  const playSynthChord = (freqs: number[]) => {
    const ctx = audioCtxRef.current;
    if (!ctx) return;
    const now = ctx.currentTime;
    freqs.forEach((f) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(f, now);
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(650, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.028, now + 0.8);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 3.6);
    });
  };

  const startPlayback = async (track: SoundtrackTrack) => {
    if (track.audio_url) {
      if (!htmlAudioRef.current) {
        htmlAudioRef.current = new Audio(track.audio_url);
        htmlAudioRef.current.onended = () => setIsPlaying(false);
      } else if (htmlAudioRef.current.src !== track.audio_url) {
        htmlAudioRef.current.src = track.audio_url;
      }
      try {
        await htmlAudioRef.current.play();
        setIsPlaying(true);
        return;
      } catch {
        // fallback to synth below
      }
    }

    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!audioCtxRef.current) audioCtxRef.current = new AC();
    if (audioCtxRef.current.state === "suspended") {
      await audioCtxRef.current.resume();
    }
    const freqs = track.fallback_freqs?.length
      ? track.fallback_freqs
      : [261.63, 329.63, 392.0, 493.88];
    playSynthChord(freqs);
    synthTimerRef.current = setInterval(() => playSynthChord(freqs), 3400);
    setIsPlaying(true);
  };

  const togglePlay = () => {
    if (!current) return;
    if (isPlaying) stopAll();
    else void startPlayback(current);
  };

  const selectTrack = (idx: number) => {
    setActiveIdx(idx);
    if (isPlaying) {
      stopAll();
      const nextTrack = tracks[idx];
      if (nextTrack) void startPlayback(nextTrack);
    }
  };

  useEffect(() => {
    return () => {
      if (htmlAudioRef.current) htmlAudioRef.current.pause();
      if (synthTimerRef.current) clearInterval(synthTimerRef.current);
    };
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("#soundtrack-player-card", {
          scale: 0.94,
          y: 44,
          opacity: 0,
          ease: "none",
          scrollTrigger: {
            trigger: "#soundtrack-player-card",
            start: "top 90%",
            end: "top 48%",
            scrub: 0.75,
          },
        });
      });
    },
    { scope: sectionRef }
  );

  const listItems: AnimatedListEntry[] = useMemo(
    () =>
      tracks.map((t, idx) => ({
        id: t.id,
        title: t.title,
        description: t.artist_credit,
        meta: `${String(idx + 1).padStart(2, "0")} · ${t.duration_label}`,
      })),
    [tracks]
  );

  if (!current) return null;

  return (
    <section
      id="soundtrack"
      ref={sectionRef}
      className="relative z-40 -mt-6 overflow-hidden rounded-t-[28px] border-t border-border-hairline bg-subtle py-20 md:rounded-t-[40px] md:py-28"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-8 lg:px-12">
        <div className="mb-10 space-y-2 text-center">
          <p className="text-sm font-medium text-accent-solid">Class soundtrack</p>
          <h2 className="text-3xl font-medium tracking-[-0.02em] text-text-primary sm:text-5xl">
            Lagu yang selalu diputar
          </h2>
        </div>

        <div
          id="soundtrack-player-card"
          className="space-y-6 rounded-[24px] border border-border-hairline bg-surface p-5 sm:p-8"
        >
          <div className="flex flex-col items-start justify-between gap-5 border-b border-border-hairline pb-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              {current.cover_url ? (
                <GlareHover
                  width="64px"
                  height="64px"
                  borderRadius="12px"
                  glareOpacity={0.22}
                  className="shrink-0 overflow-hidden border border-border-hairline"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={current.cover_url}
                    alt={current.title}
                    width={64}
                    height={64}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </GlareHover>
              ) : (
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-border-hairline bg-subtle text-accent-solid">
                  <Volume2 className="h-6 w-6" />
                </div>
              )}

              <div>
                <p className="font-mono text-xs text-accent-solid">
                  {isPlaying
                    ? current.audio_url
                      ? "Memutar · Audio"
                      : "Memutar · Lo-Fi Synth"
                    : "Dijeda"}
                </p>
                <h3 className="mt-0.5 font-serif text-2xl leading-tight text-text-primary">
                  {current.title}
                </h3>
                <p className="text-xs text-text-secondary">{current.artist_credit}</p>
              </div>
            </div>

            <div className="flex items-center gap-4 self-end sm:self-center">
              <span className="tabular font-mono text-xs text-text-muted">
                {current.duration_label}
              </span>
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? "Jeda lagu" : "Putar lagu"}
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-accent-solid text-accent-foreground transition-opacity hover:opacity-90"
              >
                {isPlaying ? (
                  <Pause className="h-5 w-5" strokeWidth={1.8} />
                ) : (
                  <Play className="ml-0.5 h-5 w-5" strokeWidth={1.8} />
                )}
              </button>
            </div>
          </div>

          <AnimatedList
            items={listItems}
            ariaLabel="Daftar lagu soundtrack kelas"
            initialSelectedIndex={activeIdx}
            onItemSelect={(_, index) => selectTrack(index)}
            theme={theme}
            accentColor={theme === "dark" ? "#f59e0b" : "#c2410c"}
            frame={false}
            showGradients={false}
            width="100%"
            maxHeight={260}
            gap={8}
            radius={12}
          />
        </div>
      </div>
    </section>
  );
}
