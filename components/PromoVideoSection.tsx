"use client";

import React, { useEffect, useRef } from "react";
import { ArrowRight } from "lucide-react";

interface PromoVideoSectionProps {
  onGetForBusiness: () => void;
}

export default function PromoVideoSection({
  onGetForBusiness,
}: PromoVideoSectionProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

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

  return (
    <section
      id="promo-film"
      className="mx-auto w-full max-w-[1320px] scroll-mt-20 px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
    >
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Seamless Auto-Playing 9:16 Video Frame (Zero Controls / Zero Overlays) */}
        <div className="flex justify-center lg:col-span-5">
          <div className="mx-auto aspect-[9/16] w-full max-w-[270px] overflow-hidden rounded-[28px] border-4 border-[#071324] bg-[#071324] shadow-xl sm:max-w-[330px]">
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
          </div>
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

          <button
            type="button"
            onClick={onGetForBusiness}
            className="swiss-btn-primary mt-6 inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold sm:w-auto"
          >
            <span>Get Tapto For Your Counter</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
