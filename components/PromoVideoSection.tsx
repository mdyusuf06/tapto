"use client";

import React from "react";
import { ArrowRight } from "lucide-react";

interface PromoVideoSectionProps {
  onGetForBusiness: () => void;
}

export default function PromoVideoSection({
  onGetForBusiness,
}: PromoVideoSectionProps) {
  return (
    <section
      id="promo-film"
      className="mx-auto w-full max-w-[1320px] scroll-mt-20 px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
    >
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Clean Native 9:16 Vertical Video Player (No Floating Mute Overlay) */}
        <div className="flex justify-center lg:col-span-5">
          <div className="mx-auto w-full max-w-[300px] overflow-hidden rounded-[28px] border-4 border-[#071324] bg-[#071324] shadow-xl sm:max-w-[350px]">
            <div className="relative aspect-[9/16] w-full bg-[#071324]">
              <video
                src="/assets/tapto-ad.mp4#t=0.4"
                playsInline
                preload="metadata"
                controls
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Right Bold Editorial Copy & CTA */}
        <div className="text-center lg:col-span-7 lg:pl-6 lg:text-left">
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
            className="swiss-btn-primary mt-6 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold sm:w-auto"
          >
            <span>Get Tapto For Your Counter</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
