"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BatteryCharging,
  Building2,
  Check,
  Palette,
  Zap,
} from "lucide-react";

interface StandCardConfig {
  id: string;
  productSlug: string;
  badgeText: string;
  badgeType: "best" | "new";
  highlighted?: boolean;
  dimensions: string;
  title: string;
  description: string;
  features: string[];
  image: string;
}

const STAND_CARDS: StandCardConfig[] = [
  {
    id: "google-review",
    productSlug: "google-review",
    badgeText: "★ BEST SELLING",
    badgeType: "best",
    dimensions: '6" H × 4" W · L-Bend Acrylic',
    title: "Tapto's Google Review Stand",
    description:
      "Turn happy walk-in customers into 5-star Google reviews in seconds. Powered by embedded NTAG215 NFC.",
    features: [
      "Embedded NTAG215 NFC Chip",
      "Instant Dynamic QR Backup",
      "Direct 5-Star Review Prompt",
    ],
    image: "/assets/google-review-3d.png",
  },
  {
    id: "payment",
    productSlug: "payment",
    badgeText: "✦ NEWLY LAUNCHED",
    badgeType: "new",
    highlighted: true,
    dimensions: '6" H × 4" W · L-Bend Acrylic',
    title: "Tapto's Payment Stand",
    description:
      "Built-in NFC tap paired with a high-contrast dynamic UPI QR code. Zero battery, zero monthly fees.",
    features: [
      "GPay, PhonePe, Paytm & UPI",
      "Zero Batteries or Monthly Fees",
      "High-Contrast Scannable QR",
    ],
    image: "/assets/payment-stand-3d.png",
  },
  {
    id: "duo",
    productSlug: "duo",
    badgeText: "★ BEST SELLING",
    badgeType: "best",
    dimensions: '6" H × 4" W · L-Bend Acrylic',
    title: "Tapto Duo (Google Review + Instagram)",
    description:
      "Dual-action counter stand engineered to grow your business on two fronts — reviews and followers.",
    features: [
      "Dual Review & Instagram Flow",
      "Tap or Scan Countertop Action",
      "Custom Brand Logo Ready",
    ],
    image: "/assets/duo-stand-3d.png",
  },
];

const TRUST_ITEMS = [
  {
    icon: BatteryCharging,
    title: "Zero Batteries",
    subtitle: "Works forever, no charging",
  },
  {
    icon: Zap,
    title: "Instant Tap",
    subtitle: "No app or download required",
  },
  {
    icon: Palette,
    title: "Custom Branded",
    subtitle: "Add your logo & colors",
  },
  {
    icon: Building2,
    title: "Bulk Ready",
    subtitle: "Multi-branch enterprise pricing",
  },
] as const;

export default function FlagshipSection() {
  return (
    <section id="stands" className="mx-auto w-full max-w-6xl">
      {/* Centered Header */}
      <motion.div
        initial={{ y: 12 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto mb-12 max-w-2xl text-center"
      >
        <span className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-[#0066FF]/15 bg-[#EBF3FF] px-4 py-1.5 text-[11px] font-bold tracking-wider text-[#0066FF] uppercase">
          ✦ FLAGSHIP HARDWARE · 6&quot; × 4&quot; L-BEND
        </span>

        <h1 className="text-3xl leading-[1.12] font-extrabold tracking-[-0.03em] text-[#071324] sm:text-4xl lg:text-[44px]">
          Three Countertop Essentials
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
          Precision 6&quot; × 4&quot; L-bend cast acrylic stands available for
          single-unit or multi-branch orders. Ready to tap out of the box.
        </p>
      </motion.div>

      {/* 3-Column Flagship Stands Grid */}
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-7">
        {STAND_CARDS.map((stand, idx) => (
          <motion.article
            key={stand.id}
            initial={{ y: 12 }}
            animate={{ y: 0 }}
            transition={{
              duration: 0.35,
              delay: idx * 0.06,
              ease: [0.22, 1, 0.36, 1],
            }}
            className={`group flex flex-col justify-between rounded-[24px] bg-white/95 p-5 transition-all duration-300 hover:-translate-y-1 ${
              stand.highlighted
                ? "border-2 border-[#0066FF]/70 shadow-[0_18px_45px_-12px_rgba(0,102,255,0.20)] hover:shadow-[0_22px_55px_-12px_rgba(0,102,255,0.26)]"
                : "border border-slate-200/80 shadow-[0_14px_40px_-15px_rgba(7,19,36,0.08)] hover:shadow-[0_20px_50px_-15px_rgba(0,102,255,0.16)]"
            }`}
          >
            <div>
              {/* Top Studio Preview Box */}
              <div className="relative mb-5 flex aspect-[4/3.6] items-center justify-center overflow-hidden rounded-[18px] bg-gradient-to-b from-[#F5F8FC] to-[#E9EFF7] p-6">
                {/* Top-Left Floating Status Badge */}
                <span
                  className={`absolute top-3 left-3 z-20 rounded-full px-3 py-1 text-[10px] font-extrabold tracking-wide uppercase shadow-sm ${
                    stand.badgeType === "new"
                      ? "bg-[#0066FF] text-white"
                      : "border border-[#F5D08A] bg-[#FFF3D6] text-[#B4690E]"
                  }`}
                >
                  {stand.badgeText}
                </span>

                {/* Concentric Translucent Rings */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 flex items-center justify-center"
                >
                  <div className="absolute h-44 w-44 rounded-full border border-[#0066FF]/[0.07]" />
                  <div className="absolute h-60 w-60 rounded-full border border-[#0066FF]/[0.07]" />
                </div>

                {/* 3D Studio Pedestal Disc Beneath Stand */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-3 left-1/2 z-[5] h-8 w-[75%] -translate-x-1/2 rounded-[100%] border border-white bg-gradient-to-b from-white via-[#EDF2F8] to-[#D4DEEC] shadow-[0_12px_25px_-8px_rgba(7,19,36,0.18)]"
                />

                {/* Stand Image Centered Cleanly on Pedestal */}
                <Image
                  src={stand.image}
                  alt={`${stand.title} — 6×4 inch L-bend acrylic NFC & QR counter stand by Tapto Bengaluru`}
                  width={480}
                  height={480}
                  className="relative z-10 max-h-[86%] w-auto object-contain drop-shadow-[0_16px_24px_rgba(7,19,36,0.14)] transition-transform duration-300 group-hover:scale-105"
                />
              </div>

              <p className="mb-1 text-[11px] font-bold tracking-wide text-[#0066FF]">
                {stand.dimensions}
              </p>

              <h2 className="mb-2 text-xl font-extrabold tracking-tight text-[#071324]">
                {stand.title}
              </h2>

              <p className="mb-5 text-sm leading-relaxed text-slate-600">
                {stand.description}
              </p>

              {/* Checkmark Feature List */}
              <ul className="mb-6 space-y-2.5 text-xs font-medium text-slate-700 sm:text-sm">
                {stand.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2.5">
                    <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#EBF3FF] text-[#0066FF]">
                      <Check className="h-3 w-3 stroke-[2.6]" />
                    </span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href={`/order?product=${stand.productSlug}`}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0066FF] to-[#1A75FF] text-sm font-semibold text-white shadow-md shadow-[#0066FF]/20 transition-all hover:from-[#0052CC] hover:to-[#0066FF] active:scale-[0.97]"
            >
              <span>Order This Stand</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.article>
        ))}
      </div>

      {/* Bottom 4-Item Trust Strip */}
      <div className="mx-auto mt-10 grid max-w-5xl grid-cols-2 gap-5 rounded-2xl border border-slate-200/70 bg-white/90 p-5 shadow-[0_8px_30px_rgba(0,102,255,0.05)] lg:grid-cols-4">
        {TRUST_ITEMS.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className={`flex items-start gap-3 ${
                idx < TRUST_ITEMS.length - 1
                  ? "lg:border-r lg:border-slate-200/70 lg:pr-4"
                  : ""
              }`}
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EBF3FF] text-[#0066FF]">
                <Icon className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#071324] sm:text-sm">
                  {item.title}
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-slate-500 sm:text-xs">
                  {item.subtitle}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Custom Orders Callout Bar */}
      <div className="mx-auto mt-6 flex max-w-3xl flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200/70 bg-white/90 px-6 py-4 shadow-sm sm:flex-row">
        <p className="text-center text-sm font-semibold text-[#071324]">
          Need custom shapes, sizes, or branding?
        </p>
        <Link
          href="/custom"
          className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-white px-5 py-2 text-xs font-bold text-[#071324] shadow-sm transition-colors hover:border-[#0066FF]/40 hover:text-[#0066FF] sm:min-h-[40px]"
        >
          <span>Explore Custom Orders</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </section>
  );
}
