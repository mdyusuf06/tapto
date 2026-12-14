"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { ArrowRight, Layers, Wifi } from "lucide-react";
import AnimatedCounter from "@/components/AnimatedCounter";
import {
  ClientDeployment,
  DEFAULT_CLIENTS,
  StandModeId,
} from "@/lib/tapto-data";

const Stand3DViewer = dynamic(() => import("@/components/Stand3DViewer"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[340px] w-full items-center justify-center sm:h-[440px] md:h-[520px]">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#0066FF]/25 border-t-[#0066FF]" />
    </div>
  ),
});

const FALLBACK_COLLAGE_IMAGES = [
  "/assets/clients/client-1.jpeg",
  "/assets/clients/client-2.jpeg",
  "/assets/clients/client-3.jpeg",
  "/assets/clients/client-4.jpeg",
  "/assets/clients/client-5.jpeg",
  "/assets/clients/client-6.jpeg",
  "/assets/clients/client-7.jpeg",
  "/assets/clients/ikoi-stand.jpeg",
];

interface HeroSectionProps {
  selectedMode: StandModeId;
  onModeChange: (mode: StandModeId) => void;
  onOrderFlagship: () => void;
  onExploreCustom: () => void;
}

export default function HeroSection({
  selectedMode,
  onModeChange,
  onOrderFlagship,
  onExploreCustom,
}: HeroSectionProps) {
  const [collageImages, setCollageImages] = useState<string[]>(
    FALLBACK_COLLAGE_IMAGES
  );

  useEffect(() => {
    let active = true;
    async function loadCollage() {
      try {
        const res = await fetch("/api/clients", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { clients?: ClientDeployment[] };
        const list =
          Array.isArray(data.clients) && data.clients.length > 0
            ? data.clients
            : DEFAULT_CLIENTS;
        const urls = Array.from(
          new Set(
            list
              .flatMap((c) =>
                c.images && c.images.length > 0 ? c.images : [c.image]
              )
              .filter(Boolean)
          )
        ).slice(0, 8);
        if (active && urls.length >= 4) {
          setCollageImages(urls);
        }
      } catch {
        // Keep fallback collage
      }
    }
    loadCollage();
    return () => {
      active = false;
    };
  }, []);

  return (
    <section
      id="top"
      className="mx-auto w-full max-w-[1320px] px-4 pt-5 pb-12 sm:px-6 lg:px-8"
    >
      {/* Editorial Pale Sky-Blue Rounded Hero Container */}
      <div className="relative overflow-hidden rounded-[36px] border border-[#E2E8F0] bg-[#DCE8F8] px-4 pt-7 pb-8 sm:px-8 sm:pt-12 sm:pb-12 lg:px-10">
        {/* Subtle Low-Opacity Client Photo Collage Backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 grid select-none grid-cols-3 gap-3 overflow-hidden rounded-[36px] p-4 md:grid-cols-4"
        >
          {collageImages.map((src, idx) => (
            <div
              key={`${src}-${idx}`}
              className="relative aspect-[4/3] overflow-hidden rounded-2xl"
            >
              <img
                src={src}
                alt=""
                loading="lazy"
                className="h-full w-full object-cover opacity-[0.07] grayscale contrast-110"
              />
            </div>
          ))}
        </div>

        {/* Soft Translucent Ice-Blue Wash + Radial Studio Spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[36px] bg-gradient-to-b from-[#DCE8F8]/90 via-[#E6EFFB]/85 to-[#F4F8FE]/95"
        />
        <div
          aria-hidden="true"
          style={{
            background:
              "radial-gradient(circle at 50% 42%, rgba(255,255,255,0.72) 0%, rgba(220,232,248,0.18) 58%, transparent 100%)",
          }}
          className="pointer-events-none absolute inset-0 rounded-[36px]"
        />

        {/* Oversized Geometric Watermark Typography */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-14 flex select-none justify-center overflow-hidden sm:top-10 lg:top-6"
        >
          <span
            style={{
              fontFamily:
                '"Syne", "Outfit", "Plus Jakarta Sans", "Montserrat", system-ui, sans-serif',
            }}
            className="bg-gradient-to-b from-white/95 to-white/30 bg-clip-text text-[22vw] leading-[0.9] font-black tracking-[-0.04em] text-transparent sm:text-[175px] lg:text-[225px]"
          >
            TAPTO
          </span>
        </div>

        {/* Mobile Header (Top of Stack on < lg screens) */}
        <div className="relative z-10 mb-3 flex flex-col items-center text-center lg:hidden">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-white px-3 py-1 font-mono text-[10px] font-semibold tracking-wider text-[#0066FF] uppercase shadow-xs">
            <span className="h-1.5 w-1.5 rounded-full bg-[#0066FF]" />
            Bengaluru Smart NFC Hardware
          </span>
          <h1 className="mt-3 text-2xl leading-tight font-extrabold tracking-[-0.02em] text-[#071324] sm:text-3xl">
            Smart NFC &amp; QR Stands Built for Modern Counters.
          </h1>
        </div>

        {/* Centerpiece Stage: Flanking Milestone/Spec Cards + Interactive 3D Stand */}
        <div className="relative z-10 grid grid-cols-1 items-center gap-5 lg:grid-cols-12 lg:gap-6">
          {/* Desktop Left Floating Card: 500+ Stands Delivered */}
          <div className="hidden justify-start lg:col-span-3 lg:flex">
            <div className="swiss-card w-full max-w-[275px] rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#0066FF]/40">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF4FC] text-[#0066FF]">
                <Wifi className="h-5 w-5 rotate-90" />
              </div>
              <h2 className="mt-4 text-base font-bold text-[#071324]">
                <AnimatedCounter target={500} suffix="+" /> Stands Delivered
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#071324]/70">
                Scaled across <AnimatedCounter target={200} suffix="+" /> cafes, salons &amp; retail locations since launching in October 2026.
              </p>
              <div className="mt-3.5 inline-flex items-center rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 font-mono text-[10px] font-semibold text-[#071324]/80">
                Rated 4.9★ Across 200+ Bengaluru Venues
              </div>
            </div>
          </div>

          {/* Centerpiece Interactive 3D Model */}
          <div className="lg:col-span-6">
            <Stand3DViewer
              selectedMode={selectedMode}
              onModeChange={onModeChange}
            />
          </div>

          {/* Desktop Right Floating Card: Tap & Scan in 0.2s */}
          <div className="hidden justify-end lg:col-span-3 lg:flex">
            <div className="swiss-card w-full max-w-[275px] rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#0066FF]/40">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF4FC] text-[#0066FF]">
                <Layers className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-base font-bold text-[#071324]">
                Tap &amp; Scan in <AnimatedCounter target={0.2} decimals={1} suffix="s" />
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#071324]/70">
                6×4 inch weighted acrylic built for iOS &amp; Android—zero apps or batteries.
              </p>
              <div className="mt-3.5 inline-flex items-center rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 font-mono text-[10px] font-semibold text-[#071324]/80">
                Custom Shapes &amp; Sizes Available
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Compact 2-Column Cards Below 3D Controls */}
        <div className="relative z-10 mt-4 grid grid-cols-2 gap-3 lg:hidden">
          <div className="swiss-card rounded-2xl p-3.5 transition-all duration-300 hover:border-[#0066FF]/40">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EEF4FC] text-[#0066FF]">
              <Wifi className="h-4 w-4 rotate-90" />
            </div>
            <h2 className="mt-2.5 text-xs font-bold text-[#071324] sm:text-sm">
              <AnimatedCounter target={500} suffix="+" /> Stands Delivered
            </h2>
            <p className="mt-1 text-[11px] leading-snug text-[#071324]/70">
              <AnimatedCounter target={200} suffix="+" /> locations • Oct 2026
            </p>
          </div>

          <div className="swiss-card rounded-2xl p-3.5 transition-all duration-300 hover:border-[#0066FF]/40">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EEF4FC] text-[#0066FF]">
              <Layers className="h-4 w-4" />
            </div>
            <h2 className="mt-2.5 text-xs font-bold text-[#071324] sm:text-sm">
              Tap &amp; Scan in <AnimatedCounter target={0.2} decimals={1} suffix="s" />
            </h2>
            <p className="mt-1 text-[11px] leading-snug text-[#071324]/70">
              6×4&quot; NFC • Custom Sizes
            </p>
          </div>
        </div>

        {/* Bottom Hero Action Row */}
        <div className="relative z-10 mx-auto mt-7 flex max-w-3xl flex-col items-center border-t border-[#E2E8F0] pt-7 text-center lg:mt-10 lg:pt-9">
          <h1 className="hidden text-3xl font-extrabold tracking-[-0.02em] text-[#071324] sm:text-4xl lg:block lg:text-[46px] lg:leading-[1.1]">
            Smart NFC &amp; QR Stands Built for Modern Counters.
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-[#071324]/70 sm:text-base lg:mt-3.5">
            Engineered in Bengaluru for instant UPI payments, 5-star Google reviews, and dual social growth—with zero batteries and zero monthly fees.
          </p>

          <div className="mt-6 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row sm:gap-3.5">
            <button
              type="button"
              onClick={onOrderFlagship}
              className="swiss-btn-primary inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full px-7 py-3 text-sm font-semibold sm:w-auto"
            >
              <span>Order Flagship Stand</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onExploreCustom}
              className="swiss-btn-secondary inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold sm:w-auto"
            >
              <span>Explore Tapto Custom</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
