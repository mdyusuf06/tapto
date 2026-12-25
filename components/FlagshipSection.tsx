"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Star } from "lucide-react";
import ImageLightbox from "@/components/ImageLightbox";

interface StandCardConfig {
  id: string;
  productSlug: string;
  dimensionLabel: string;
  title: string;
  description: string;
  features: string[];
  image: string;
  badge: string;
  badgeVariant: "gold" | "blue";
}

const STAND_CARDS: StandCardConfig[] = [
  {
    id: "google-review",
    productSlug: "google-review",
    dimensionLabel: '6" H × 4" W · L-Bend Acrylic',
    title: "Tapto's Google Review Stand",
    description:
      "Turn happy walk-in customers into 5-star Google reviews in seconds. Powered by embedded NTAG215 NFC.",
    features: [
      "⚡ Instant NTAG215 Tap",
      "📱 Dynamic QR Backup",
      "⭐ 5-Star Review Prompt",
    ],
    image: "/assets/google-review-3d.png",
    badge: "Best Selling",
    badgeVariant: "gold",
  },
  {
    id: "payment",
    productSlug: "payment",
    dimensionLabel: '6" H × 4" W · L-Bend Acrylic',
    title: "Tapto's Payment Stand",
    description:
      "Built-in NFC tap paired with high-contrast dynamic UPI QR code. Zero battery, zero monthly fees.",
    features: [
      "💸 GPay, PhonePe & Paytm",
      "🔋 Zero Batteries Ever",
      "✨ High-Contrast QR",
    ],
    image: "/assets/payment-stand-3d.png",
    badge: "Newly Launched",
    badgeVariant: "blue",
  },
  {
    id: "dual",
    productSlug: "duo",
    dimensionLabel: '6" H × 4" W · L-Bend Acrylic',
    title: "Tapto Duo (Google Review + Instagram)",
    description:
      "Dual-action counter stand engineered to grow reviews and followers on two fronts at once.",
    features: [
      "📸 Reviews + IG Followers",
      "👆 Tap or Scan Magic",
      "🎨 Custom Brand Logo",
    ],
    image: "/assets/duo-stand-3d.png",
    badge: "Best Selling",
    badgeVariant: "gold",
  },
];

export default function FlagshipSection() {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [lightbox, setLightbox] = useState<{
    src: string;
    title: string;
  } | null>(null);

  const openLightbox = (src: string, title: string) => {
    setLightbox({ src, title });
  };

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const firstChild = el.firstElementChild as HTMLElement | null;
    const cardWidth = firstChild ? firstChild.offsetWidth + 16 : 300;
    const idx = Math.round(el.scrollLeft / cardWidth);
    setActiveSlide(Math.max(0, Math.min(STAND_CARDS.length - 1, idx)));
  };

  const scrollToSlide = (idx: number) => {
    const el = scrollRef.current;
    if (!el) return;
    const targetChild = el.children[idx] as HTMLElement | undefined;
    if (targetChild) {
      el.scrollTo({
        left: targetChild.offsetLeft - 16,
        behavior: "smooth",
      });
    }
    setActiveSlide(idx);
  };

  return (
    <section
      id="stands"
      className="mx-auto w-full max-w-[1320px] px-4 pt-6 sm:px-6 md:pt-14 lg:px-8"
    >
      {/* Editorial Section Header */}
      <motion.div
        initial={{ y: 12 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="mb-6 flex flex-col items-center text-center md:mb-10"
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-white bg-white/95 px-3.5 py-1 font-mono text-[10px] font-bold tracking-[0.14em] text-[#0066FF] uppercase shadow-xs md:px-4 md:py-1.5 md:text-[11px]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#0066FF]" />
          <span>FLAGSHIP HARDWARE • 6&quot; × 4&quot; L-BEND</span>
        </span>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-[#071324] sm:text-4xl md:mt-4 md:text-5xl">
          Three Countertop Essentials
        </h1>
        <p className="mt-2 max-w-xl text-xs leading-relaxed text-slate-600 md:mt-3 md:text-base">
          Precision 6&quot; × 4&quot; L-bend cast acrylic stands available for single-unit or multi-branch orders. Ready to tap out of the box.
        </p>
      </motion.div>

      {/* Mobile Swipe Carousel / Desktop 3-Column Grid */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="mobile-carousel -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 md:mx-0 md:grid md:grid-cols-3 md:gap-7 md:overflow-visible md:px-0 md:pb-0"
      >
        {STAND_CARDS.map((card, idx) => {
          const isNew = card.badgeVariant === "blue";
          const badgeClassName = `inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] font-bold tracking-wider uppercase ${
            isNew
              ? "bg-[#0066FF] text-white shadow-sm"
              : "border border-amber-400/40 bg-amber-500/15 text-amber-800"
          }`;

          return (
            <motion.div
              key={card.id}
              initial={{ y: 12 }}
              animate={{ y: 0 }}
              transition={{
                duration: 0.35,
                delay: idx * 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="group flex w-[86vw] max-w-[360px] min-w-0 shrink-0 snap-center flex-col justify-between overflow-hidden rounded-[24px] border border-slate-200/80 bg-white/95 p-4 shadow-[0_14px_40px_-15px_rgba(7,19,36,0.08)] transition-all duration-300 hover:-translate-y-1 hover:border-[#0066FF] hover:shadow-[0_18px_45px_-12px_rgba(0,102,255,0.18)] sm:p-5 md:w-auto md:max-w-none"
            >
              <div className="w-full min-w-0">
                {/* Badge Row Above Image Stage */}
                <div className="mb-2.5 flex items-center justify-between">
                  <span className={badgeClassName}>
                    {isNew ? (
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
                    ) : (
                      <Star className="h-3 w-3 fill-amber-500 text-amber-600" />
                    )}
                    <span>{card.badge}</span>
                  </span>
                </div>

                {/* Click-to-Enlarge Image Stage */}
                <button
                  type="button"
                  onClick={() => openLightbox(card.image, card.title)}
                  aria-label={`View larger image of ${card.title}`}
                  className="group/img relative mb-4 flex h-[210px] w-full cursor-zoom-in items-center justify-center overflow-hidden rounded-[18px] bg-gradient-to-b from-[#F5F8FC] to-[#E9EFF7] p-4 sm:h-[240px] md:h-auto md:aspect-[4/3.6]"
                >
                  <Image
                    src={card.image}
                    alt={`${card.title} — 6×4 inch L-bend acrylic NFC and QR counter stand by Tapto Bengaluru`}
                    width={540}
                    height={540}
                    className="max-h-full w-auto object-contain drop-shadow-[0_18px_28px_rgba(7,19,36,0.10)] transition-transform duration-300 group-hover/img:scale-105"
                  />
                </button>

                {/* Wrapped Text Block */}
                <p className="mb-1 w-full min-w-0 text-[11px] font-bold whitespace-normal break-words text-[#0066FF]">
                  {card.dimensionLabel}
                </p>
                <h2 className="w-full min-w-0 text-lg font-extrabold tracking-tight whitespace-normal break-words text-[#071324] sm:text-xl">
                  {card.title}
                </h2>
                <p className="mt-1.5 w-full min-w-0 text-xs leading-relaxed whitespace-normal break-words text-slate-600 sm:text-sm">
                  {card.description}
                </p>

                {/* Feature List */}
                <ul className="mt-3.5 w-full min-w-0 space-y-1.5">
                  {card.features.map((feat) => (
                    <li
                      key={feat}
                      className="w-full min-w-0 text-xs font-medium whitespace-normal break-words text-[#071324]/80 sm:text-[13px]"
                    >
                      {feat}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 w-full min-w-0 pt-2">
                <Link
                  href={`/order?product=${card.productSlug}`}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#0066FF] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-[#0066FF]/20 transition-all hover:bg-[#0052CC] active:scale-[0.97]"
                >
                  <span>Order This Stand</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Mobile Swipe Indicator Dots */}
      <div className="mt-2 flex flex-col items-center gap-1.5 md:hidden">
        <div className="flex items-center justify-center gap-2">
          {STAND_CARDS.map((card, idx) => (
            <button
              key={card.id}
              type="button"
              aria-label={`View ${card.title}`}
              onClick={() => scrollToSlide(idx)}
              className={`h-2 cursor-pointer rounded-full transition-all ${
                activeSlide === idx ? "w-6 bg-[#0066FF]" : "w-2 bg-slate-300"
              }`}
            />
          ))}
        </div>
        <p className="font-mono text-[11px] font-medium text-slate-500">
          Swipe to explore all 3 stands →
        </p>
      </div>

      {/* Bottom Horizontal Trust Pill Bar */}
      <div className="mx-auto mt-8 flex max-w-5xl flex-wrap items-center justify-center gap-x-5 gap-y-2 rounded-2xl border border-slate-200/80 bg-white/90 px-5 py-3.5 text-xs text-slate-600 shadow-[0_8px_30px_rgba(0,102,255,0.05)] sm:text-[13px] md:rounded-full">
        <span className="font-medium">
          🔋 <strong className="font-semibold text-[#071324]">Zero Batteries</strong> — Works forever
        </span>
        <span className="hidden text-slate-300 md:inline">·</span>
        <span className="font-medium">
          ⚡ <strong className="font-semibold text-[#071324]">Instant Tap</strong> — No apps needed
        </span>
        <span className="hidden text-slate-300 md:inline">·</span>
        <span className="font-medium">
          🎨 <strong className="font-semibold text-[#071324]">Custom Branded</strong> — Your logo &amp; colors
        </span>
        <span className="hidden text-slate-300 md:inline">·</span>
        <span className="font-medium">
          🚀 <strong className="font-semibold text-[#071324]">Bulk Ready</strong> — Multi-branch savings
        </span>
      </div>

      <ImageLightbox
        src={lightbox?.src ?? null}
        alt={lightbox?.title}
        caption={lightbox?.title}
        onClose={() => setLightbox(null)}
      />
    </section>
  );
}
