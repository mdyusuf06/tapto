"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight, Camera, Play, Star, Zap } from "lucide-react";
import { StandModeId } from "@/lib/tapto-data";

const Stand3DViewer = dynamic(() => import("@/components/Stand3DViewer"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[290px] w-full items-center justify-center sm:h-[420px] md:h-[480px]">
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
      className="relative overflow-hidden bg-white pt-6 pb-8 sm:pt-10 sm:pb-12"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Copy, CTAs & Feature Strip */}
          <div className="text-center lg:col-span-6 lg:text-left">
            <h1 className="text-4xl leading-[1.08] font-extrabold tracking-[-0.03em] text-[#071324] sm:text-5xl lg:text-[56px]">
              Smart NFC &amp;
              <br className="hidden sm:inline" /> QR Stands Built
              <br className="hidden sm:inline" /> for{" "}
              <span className="text-[#0066FF]">Modern</span> Counters.
            </h1>

            <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-slate-600 sm:text-lg lg:mx-0">
              Instant UPI payments, 5-star Google reviews &amp; social growth —
              zero batteries or apps.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5 lg:justify-start">
              <Link
                href="/order"
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full bg-[#0066FF] px-7 py-3.5 text-sm font-semibold text-white shadow-md shadow-[#0066FF]/20 transition-all hover:-translate-y-0.5 hover:bg-[#0052CC] active:scale-[0.97] sm:text-base"
              >
                <span>Order Now</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <button
                type="button"
                onClick={handleScrollToDemo}
                className="inline-flex min-h-[50px] cursor-pointer items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-[#071324] transition-all hover:-translate-y-0.5 hover:border-[#0066FF]/40 active:scale-[0.97] sm:text-base"
              >
                <Play className="h-3.5 w-3.5 fill-[#0066FF] text-[#0066FF]" />
                <span>Watch Demo</span>
              </button>
            </div>

            {/* Bottom Feature Strip */}
            <div className="mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-sm font-semibold text-[#071324] lg:justify-start">
              <span className="inline-flex items-center gap-1.5">
                <Zap className="h-4 w-4 fill-amber-400 text-amber-500" />
                <span>Tap &amp; Pay</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
                <span>Get Reviews</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Camera className="h-4 w-4 text-[#0066FF]" />
                <span>Grow on Instagram</span>
              </span>
            </div>
          </div>

          {/* Right Column: Interactive 3D Stand Viewer with Pale-Blue Curved Studio Glow */}
          <div className="relative lg:col-span-6">
            <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[#DCE9FF] via-[#EEF4FF] to-transparent px-3 pt-4 pb-6 sm:px-6 sm:pt-6 sm:pb-7 lg:rounded-tl-[48px] lg:rounded-tr-[32px] lg:rounded-br-[32px] lg:rounded-bl-[120px]">
              <Stand3DViewer
                selectedMode={selectedMode}
                onModeChange={setSelectedMode}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
