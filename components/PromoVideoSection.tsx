"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Volume2, VolumeX } from "lucide-react";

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
      id="promo-film"
      className="mx-auto w-full max-w-[1320px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
    >
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Tap-to-Unmute Auto-Playing 9:16 Video Frame (No Native Controls) */}
        <div className="flex justify-center lg:col-span-5">
          <button
            type="button"
            onClick={handleToggleSound}
            aria-label={isMuted ? "Tap for sound" : "Mute video sound"}
            className="group relative mx-auto aspect-[9/16] w-full max-w-[270px] cursor-pointer overflow-hidden rounded-[28px] border-4 border-[#071324] bg-[#071324] text-left shadow-xl sm:max-w-[330px]"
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

            {/* Minimal Translucent Sound Status Pill */}
            {isMuted ? (
              <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-[#071324]/75 px-3 py-1.5 text-[11px] font-semibold text-white shadow-sm">
                <VolumeX className="h-3.5 w-3.5" />
                <span>Tap for sound</span>
              </span>
            ) : (
              <span className="absolute right-3 bottom-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#071324]/55 text-white/90 transition-opacity group-hover:opacity-100">
                <Volume2 className="h-3.5 w-3.5" />
              </span>
            )}
          </button>
        </div>

        {/* Right Bold Editorial Copy & CTA */}
        <div className="px-4 text-center lg:col-span-7 lg:px-0 lg:pl-6 lg:text-left">
          <p className="font-mono text-xs font-semibold tracking-[0.14em] text-[#0066FF] uppercase">
            Live Counter Reel
          </p>
          <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-[#071324] sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
            Watch How One Tap Transforms Your Counter.
          </h2>
          <p className="mx-auto mt-3.5 max-w-xl text-sm leading-relaxed text-[#071324]/70 sm:text-base lg:mx-0">
            From effortless UPI bill settlement to instant 5-star Google reviews and dual Instagram growth—every Tapto stand is engineered to turn everyday checkouts into immediate customer action.
          </p>

          <div className="mx-auto mt-6 grid max-w-lg grid-cols-3 gap-4 border-y border-[#E2E8F0] py-4 sm:py-5 lg:mx-0">
            <div>
              <p className="font-mono text-xl font-extrabold text-[#071324] sm:text-2xl">
                0.2s
              </p>
              <p className="mt-0.5 text-[11px] font-medium text-[#071324]/65 sm:text-xs">
                Tap response
              </p>
            </div>
            <div>
              <p className="font-mono text-xl font-extrabold text-[#0066FF] sm:text-2xl">
                0 Apps
              </p>
              <p className="mt-0.5 text-[11px] font-medium text-[#071324]/65 sm:text-xs">
                iOS &amp; Android
              </p>
            </div>
            <div>
              <p className="font-mono text-xl font-extrabold text-[#071324] sm:text-2xl">
                0W
              </p>
              <p className="mt-0.5 text-[11px] font-medium text-[#071324]/65 sm:text-xs">
                Zero battery
              </p>
            </div>
          </div>

          <Link
            href="/order"
            className="swiss-btn-primary mt-6 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold sm:w-auto"
          >
            <span>Get Tapto For Your Counter</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
