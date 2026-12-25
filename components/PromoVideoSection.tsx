"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Infinity, LayoutGrid, Volume2, VolumeX, Zap } from "lucide-react";

export default function PromoVideoSection() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  const handleToggleSound = () => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !video.muted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
    video.play().catch(() => {});
  };

  return (
    <section
      id="demo-video"
      className="mx-auto w-full max-w-[1320px] scroll-mt-24 px-4 py-10 sm:px-6 sm:py-16 lg:px-8"
    >
      <motion.div
        initial={{ y: 12 }}
        whileInView={{ y: 0 }}
        viewport={{ once: true, amount: "some" }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12"
      >
        {/* Left: Auto-Playing 9:16 Video Frame (No Native Controls, Tap-to-Unmute Pill) */}
        <div className="flex justify-center lg:col-span-5">
          <motion.button
            type="button"
            whileTap={{ scale: 0.985 }}
            onClick={handleToggleSound}
            aria-label={isMuted ? "Tap for sound" : "Mute video sound"}
            className="group relative mx-auto aspect-[9/16] w-full max-w-[340px] cursor-pointer overflow-hidden rounded-[28px] border-4 border-[#071324] bg-[#071324] text-left shadow-xl"
          >
            <video
              ref={videoRef}
              src="/assets/tapto-ad.mp4"
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              className="pointer-events-none h-full w-full select-none object-cover"
            />

            {/* Minimal Translucent Bottom-Right Sound Pill */}
            {isMuted ? (
              <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-[#071324]/75 px-3 py-1.5 text-[11px] font-semibold text-white shadow-sm">
                <VolumeX className="h-3.5 w-3.5" />
                <span>Tap for sound</span>
              </span>
            ) : (
              <span className="absolute right-3 bottom-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#071324]/45 text-white/90 opacity-75 transition-opacity group-hover:opacity-100">
                <Volume2 className="h-3.5 w-3.5" />
              </span>
            )}
          </motion.button>
        </div>

        {/* Right: Editorial Copy, 3-Column Icon Stat Row & Primary CTA */}
        <div className="px-2 text-center lg:col-span-7 lg:pl-4 lg:text-left">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F7F2] px-3.5 py-1.5 font-mono text-[11px] font-bold tracking-[0.14em] text-[#047857] uppercase">
            <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
            <span>LIVE · INSTANT · EASY</span>
          </span>

          <h2 className="mt-3.5 text-3xl font-extrabold tracking-tight text-[#071324] sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
            Watch How One Tap Transforms Your Counter.
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base lg:mx-0">
            From effortless UPI bill settlement to instant 5-star Google reviews
            and dual Instagram growth — every Tapto stand is engineered to turn
            everyday checkouts into memorable customer action.
          </p>

          {/* 3-Column Icon Stat Row */}
          <div className="mx-auto my-7 grid max-w-lg grid-cols-3 gap-4 border-y border-slate-200/80 py-5 lg:mx-0">
            <div className="flex flex-col items-center lg:items-start">
              <div className="flex items-center gap-1.5">
                <Zap className="h-4 w-4 text-[#0066FF]" />
                <span className="font-mono text-xl font-extrabold text-[#071324] sm:text-2xl">
                  0.2s
                </span>
              </div>
              <p className="mt-1 text-xs font-medium text-slate-500">
                Tap Response
              </p>
            </div>

            <div className="flex flex-col items-center lg:items-start">
              <div className="flex items-center gap-1.5">
                <LayoutGrid className="h-4 w-4 text-[#0066FF]" />
                <span className="font-mono text-xl font-extrabold text-[#0066FF] sm:text-2xl">
                  6+ Apps
                </span>
              </div>
              <p className="mt-1 text-xs font-medium text-slate-500">
                (UPI &amp; More)
              </p>
            </div>

            <div className="flex flex-col items-center lg:items-start">
              <div className="flex items-center gap-1.5">
                <Infinity className="h-4 w-4 text-[#0066FF]" />
                <span className="font-mono text-xl font-extrabold text-[#071324] sm:text-2xl">
                  ₹0
                </span>
              </div>
              <p className="mt-1 text-xs font-medium text-slate-500">
                Zero Battery
              </p>
            </div>
          </div>

          <Link
            href="/order"
            className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-[#0066FF] px-7 py-3.5 text-sm font-semibold text-white shadow-md shadow-[#0066FF]/20 transition-all hover:-translate-y-0.5 hover:bg-[#0052CC] active:scale-[0.97] sm:w-auto sm:text-base"
          >
            <span>Get Tapto For Your Counter</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
