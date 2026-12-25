"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight, Play, Star, TrendingUp, Zap } from "lucide-react";
import { StandModeId } from "@/lib/tapto-data";

const Stand3DViewer = dynamic(() => import("@/components/Stand3DViewer"), {
  ssr: false,
  loading: () => (
    <div className="mt-2 flex h-[250px] w-full items-center justify-center sm:h-[340px] md:mt-0 md:h-[460px] lg:h-[500px]">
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
      style={{
        backgroundColor: "#f8fbff",
        backgroundImage:
          "radial-gradient(ellipse 65% 65% at 72% 45%, rgba(208, 226, 255, 0.55) 0%, rgba(235, 243, 255, 0.25) 55%, transparent 80%), radial-gradient(ellipse 50% 45% at 15% 20%, rgba(226, 238, 255, 0.45) 0%, transparent 70%), radial-gradient(rgba(0, 102, 255, 0.045) 1px, transparent 1px)",
        backgroundSize: "100% 100%, 100% 100%, 24px 24px",
      }}
      className="relative -mt-[76px] w-full overflow-hidden pt-20 pb-8 md:pt-28 md:pb-16"
    >
      <div className="relative z-10 mx-auto w-full max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-3 md:gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Left Column: Pills, Headline, Subheadline, CTAs & Rating Line */}
          <div className="text-center lg:col-span-6 lg:text-left">
            {/* Top 3 Crisp Feature Pills (Single Row on Mobile) */}
            <div className="no-scrollbar mb-3 flex flex-nowrap justify-center gap-1.5 overflow-x-auto md:mb-6 md:flex-wrap md:gap-2.5 lg:justify-start">
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-slate-200/80 bg-white px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap text-[#071324] shadow-xs md:gap-1.5 md:px-3.5 md:py-1.5 md:text-xs">
                <Zap className="h-3 w-3 fill-amber-400 text-amber-500 md:h-3.5 md:w-3.5" />
                <span>Tap &amp; Go</span>
              </span>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-slate-200/80 bg-white px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap text-[#071324] shadow-xs md:gap-1.5 md:px-3.5 md:py-1.5 md:text-xs">
                <Star className="h-3 w-3 fill-amber-400 text-amber-500 md:h-3.5 md:w-3.5" />
                <span>Get Reviews</span>
              </span>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-slate-200/80 bg-white px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap text-[#071324] shadow-xs md:gap-1.5 md:px-3.5 md:py-1.5 md:text-xs">
                <TrendingUp className="h-3 w-3 text-[#0066FF] md:h-3.5 md:w-3.5" />
                <span>Grow Your Business</span>
              </span>
            </div>

            <h1 className="text-[30px] leading-[1.1] font-extrabold tracking-tight text-[#071324] md:text-5xl lg:text-[56px] lg:leading-[1.06] lg:tracking-[-0.03em]">
              Smart NFC &amp;
              <br className="hidden sm:inline" /> QR Stands Built
              <br className="hidden sm:inline" /> for{" "}
              <span className="text-[#0066FF]">Modern</span> Counters.
            </h1>

            <p className="mx-auto mt-2.5 max-w-[300px] text-[13px] leading-snug text-slate-600 md:mt-4 md:max-w-md md:text-lg md:leading-relaxed lg:mx-0">
              Instant UPI payments, 5-star Google reviews &amp; social growth —
              zero batteries or apps.
            </p>

            {/* Primary & Secondary CTAs (Side-by-Side Row on Mobile) */}
            <div className="mt-4 flex w-full items-center justify-center gap-2.5 md:mt-7 md:w-auto md:gap-3.5 lg:justify-start">
              <Link
                href="/order"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#0066FF] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#0066FF]/25 transition-all hover:-translate-y-0.5 hover:bg-[#0052CC] active:scale-[0.97] md:min-h-[50px] md:flex-none md:px-7 md:py-3.5 md:text-base"
              >
                <span>Order Now</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <button
                type="button"
                onClick={handleScrollToDemo}
                className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full border border-slate-200/90 bg-white px-4 py-3 text-sm font-semibold text-[#071324] shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#0066FF]/40 active:scale-[0.97] md:min-h-[50px] md:flex-none md:px-6 md:py-3.5 md:text-base"
              >
                <Play className="h-3.5 w-3.5 fill-[#071324] text-[#071324]" />
                <span>Watch Demo</span>
              </button>
            </div>

            {/* Tighter Rating Line */}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 text-[11px] font-medium text-slate-600 md:mt-7 md:gap-2 md:text-sm lg:justify-start">
              <div
                aria-label="5 stars"
                className="inline-flex items-center gap-0.5"
              >
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className="h-3 w-3 fill-[#F59E0B] text-[#F59E0B] md:h-3.5 md:w-3.5"
                  />
                ))}
              </div>
              <span>
                Rated <strong className="font-bold text-[#071324]">4.9/5</strong>{" "}
                by 200+ local businesses
              </span>
              <span className="text-slate-300">|</span>
              <span>100% Battery-Free</span>
            </div>
          </div>

          {/* Right Column: Interactive 3D Stand on Pedestal Stage */}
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
