"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowRight, Volume2, VolumeX } from "lucide-react";

interface PromoVideoSectionProps {
  onGetForBusiness: () => void;
}

export default function PromoVideoSection({
  onGetForBusiness,
}: PromoVideoSectionProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    const el = containerRef.current;
    const video = videoRef.current;
    if (!el || !video || typeof IntersectionObserver === "undefined") return;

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

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setIsMuted(video.muted);
  };

  return (
    <section
      id="promo-film"
      className="mx-auto w-full max-w-[1320px] scroll-mt-20 px-4 py-16 sm:px-6 lg:px-8"
    >
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
        {/* Left Vertical 9:16 Mobile-Reel Frame (5 cols) */}
        <div
          ref={containerRef}
          className="flex justify-center lg:col-span-5"
        >
          <div className="mx-auto w-full max-w-[320px] rounded-[32px] border border-[#1E293B] bg-[#071324] p-2.5 shadow-[0_24px_48px_-15px_rgba(7,19,36,0.28)] sm:max-w-[360px]">
            <div className="relative aspect-[9/16] w-full overflow-hidden rounded-[24px] bg-[#071324]">
              <video
                ref={videoRef}
                src="/assets/tapto-ad.mp4"
                playsInline
                autoPlay
                muted={isMuted}
                loop
                preload="metadata"
                className="h-full w-full object-cover"
              />

              {/* Clean Mute / Unmute Toggle in Bottom-Right Corner */}
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? "Unmute video" : "Mute video"}
                className="absolute right-3.5 bottom-3.5 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[#071324]/85 text-white shadow-md transition-transform hover:scale-105"
              >
                {isMuted ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Right Bold Editorial Copy & CTA (7 cols) */}
        <div className="lg:col-span-7 lg:pl-6">
          <p className="font-mono text-xs font-semibold tracking-[0.14em] text-[#0066FF] uppercase">
            Live Counter Reel
          </p>
          <h2 className="mt-2.5 text-3xl font-extrabold tracking-tight text-[#071324] sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
            Watch How One Tap Transforms Your Counter.
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#071324]/70 sm:text-base">
            From effortless UPI bill settlement to instant 5-star Google reviews and dual Instagram growth—every Tapto stand is engineered to turn everyday checkouts into immediate customer action.
          </p>

          <div className="mt-8 grid max-w-lg grid-cols-3 gap-4 border-y border-[#E2E8F0] py-5">
            <div>
              <p className="font-mono text-2xl font-extrabold text-[#071324]">
                0.2s
              </p>
              <p className="mt-0.5 text-xs font-medium text-[#071324]/65">
                Tap response
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl font-extrabold text-[#0066FF]">
                0 Apps
              </p>
              <p className="mt-0.5 text-xs font-medium text-[#071324]/65">
                iOS &amp; Android
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl font-extrabold text-[#071324]">
                0W
              </p>
              <p className="mt-0.5 text-xs font-medium text-[#071324]/65">
                Zero battery
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onGetForBusiness}
            className="swiss-btn-primary mt-8 inline-flex cursor-pointer items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold"
          >
            <span>Get Tapto For Your Counter</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
