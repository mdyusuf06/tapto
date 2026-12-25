"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight, Play, Star, TrendingUp, Zap } from "lucide-react";
import { StandModeId } from "@/lib/tapto-data";

const Stand3DViewer = dynamic(() => import("@/components/Stand3DViewer"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[340px] w-full items-center justify-center sm:h-[450px] md:h-[520px]">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#0066FF]/25 border-t-[#0066FF]" />
    </div>
  ),
});

export default function HeroSection() {
  const [selectedMode, setSelectedMode] =
    useState<StandModeId>("google-review");

  const handleScrollToDemo = () => {
    const el = document.getElementById("demo-video");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <section
      id="top"
      className="relative w-full overflow-hidden pt-6 pb-10 sm:pt-8 lg:pt-10 lg:pb-12"
    >
      {/* Layer 1 (Base Gradient): Soft Luminous Wash Blending Seamlessly into Body Gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-br from-[#EAF2FF]/80 via-[#F5F9FF]/50 to-transparent"
      />

      {/* Layer 2 (Right Café-Counter Backdrop): Warm Marble Café Counter Filling Right 65% with Smooth Left Fade */}
      <img
        src="/assets/hero-bg.jpg"
        alt=""
        aria-hidden="true"
        style={{
          maskImage:
            "linear-gradient(to right, transparent 0%, rgba(0,0,0,0.45) 28%, rgba(0,0,0,1) 62%)",
          WebkitMaskImage:
            "linear-gradient(to right, transparent 0%, rgba(0,0,0,0.45) 28%, rgba(0,0,0,1) 62%)",
        }}
        className="pointer-events-none absolute top-0 right-0 z-0 h-full w-full object-cover object-right select-none lg:w-[65%]"
      />

      {/* Bottom Edge Seamless Fade Into Global Gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-20 bg-gradient-to-t from-[#f4f8ff] via-[#f4f8ff]/60 to-transparent"
      />

      {/* Layer 3 (Subtle Radial Spotlight Behind 3D Stand) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-[5%] z-0 h-[480px] w-[480px] -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.65)_0%,rgba(0,102,255,0.08)_45%,transparent_72%)] sm:h-[580px] sm:w-[580px]"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Copy, 3 Feature Pills & CTAs */}
          <div className="text-center lg:col-span-6 lg:text-left">
            <h1 className="text-4xl leading-[1.06] font-extrabold tracking-[-0.03em] text-[#071324] sm:text-5xl lg:text-[56px]">
              Smart NFC &amp;
              <br className="hidden sm:inline" /> QR Stands Built
              <br className="hidden sm:inline" /> for{" "}
              <span className="text-[#0066FF]">Modern</span> Counters.
            </h1>

            <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-slate-600 sm:text-lg lg:mx-0">
              Instant UPI payments, 5-star Google reviews &amp; social growth —
              zero batteries or apps.
            </p>

            {/* 3 Crisp Feature Pills Row */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5 lg:justify-start">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#071324] shadow-xs sm:text-sm">
                <Zap className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                <span>Tap &amp; Go</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#071324] shadow-xs sm:text-sm">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                <span>Get Reviews</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#071324] shadow-xs sm:text-sm">
                <TrendingUp className="h-3.5 w-3.5 text-[#0066FF]" />
                <span>Grow Your Business</span>
              </span>
            </div>

            {/* Primary & Secondary CTAs */}
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5 lg:justify-start">
              <Link
                href="/order"
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full bg-[#0066FF] px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#0066FF]/25 transition-all hover:-translate-y-0.5 hover:bg-[#0052CC] active:scale-[0.97] sm:text-base"
              >
                <span>Order Now</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <button
                type="button"
                onClick={handleScrollToDemo}
                className="inline-flex min-h-[50px] cursor-pointer items-center justify-center gap-2 rounded-full border border-slate-200 bg-white/95 px-6 py-3.5 text-sm font-semibold text-[#071324] transition-all hover:-translate-y-0.5 hover:border-[#0066FF]/40 active:scale-[0.97] sm:text-base"
              >
                <Play className="h-3.5 w-3.5 fill-[#0066FF] text-[#0066FF]" />
                <span>Watch Demo</span>
              </button>
            </div>
          </div>

          {/* Right Column: Interactive 3D Stand */}
          <div className="relative lg:col-span-6">
            <Stand3DViewer
              selectedMode={selectedMode}
              onModeChange={setSelectedMode}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
