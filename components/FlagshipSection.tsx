"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Star } from "lucide-react";
import { FLAGSHIP_STANDS, StandModeId } from "@/lib/tapto-data";

const ORDER_QUERY_MAP: Record<StandModeId, string> = {
  "google-review": "google-review",
  payment: "payment",
  dual: "duo",
};

export default function FlagshipSection() {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const firstChild = el.firstElementChild as HTMLElement | null;
    const cardWidth = firstChild ? firstChild.offsetWidth + 16 : 300;
    const idx = Math.round(el.scrollLeft / cardWidth);
    setActiveSlide(Math.max(0, Math.min(FLAGSHIP_STANDS.length - 1, idx)));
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
      className="mx-auto w-full max-w-[1320px] px-4 py-8 sm:px-6 md:py-16 lg:px-8"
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

      {/* Mobile Swipeable Card Carousel / Desktop 3-Column Grid */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-6 md:mx-0 md:grid md:grid-cols-3 md:gap-7 md:overflow-visible md:px-0 md:pb-0"
      >
        {FLAGSHIP_STANDS.map((stand, idx) => {
          const isNew = stand.badgeVariant === "newly-launched";
          const productSlug = ORDER_QUERY_MAP[stand.id];
          return (
            <motion.article
              key={stand.id}
              initial={{ y: 12 }}
              animate={{ y: 0 }}
              transition={{
                duration: 0.35,
                delay: idx * 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="group flex min-w-[84vw] shrink-0 snap-center flex-col justify-between rounded-[24px] border border-white bg-white/95 p-4 shadow-[0_16px_45px_-15px_rgba(0,102,255,0.12)] transition-all duration-300 hover:-translate-y-1.5 sm:min-w-[60vw] md:min-w-0 md:rounded-[28px] md:p-6"
            >
              <div>
                {/* Soft-Blue Studio Preview Stage (Compact on Mobile) */}
                <div className="relative flex h-[210px] w-full items-center justify-center rounded-2xl bg-gradient-to-b from-[#F4F8FF] to-[#E6F0FF] p-4 md:h-auto md:aspect-square md:p-6">
                  <Image
                    src={stand.cardImage}
                    alt={`${stand.name} — 6×4 inch L-bend acrylic NFC and QR counter stand by Tapto Bengaluru`}
                    width={540}
                    height={540}
                    className="h-full w-full object-contain drop-shadow-[0_18px_28px_rgba(7,19,36,0.10)] transition-transform duration-300 group-hover:scale-105"
                  />
                  {stand.badge && (
                    <span
                      className={`absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] font-bold tracking-wider uppercase md:top-3.5 md:left-3.5 md:px-3 ${
                        isNew
                          ? "bg-[#0066FF] text-white shadow-sm"
                          : "border border-amber-400/40 bg-amber-500/15 text-amber-800"
                      }`}
                    >
                      {isNew ? (
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
                      ) : (
                        <Star className="h-3 w-3 fill-amber-500 text-amber-600" />
                      )}
                      <span>{stand.badge}</span>
                    </span>
                  )}
                </div>

                <p className="mt-3.5 font-mono text-[10px] font-semibold text-[#0066FF] md:mt-5 md:text-[11px]">
                  {stand.dimensions}
                </p>
                <h2 className="mt-1 text-lg font-extrabold tracking-tight text-[#071324] md:mt-1.5 md:text-xl">
                  {stand.name}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 md:mt-2 md:text-sm">
                  {stand.description}
                </p>
              </div>

              <div className="mt-4 border-t border-slate-100 pt-4 md:mt-6 md:pt-5">
                <Link
                  href={`/order?product=${productSlug}`}
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#0066FF] px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-[#0066FF]/20 transition-all hover:bg-[#0052CC] active:scale-[0.97] md:min-h-[48px] md:py-3"
                >
                  <span>Order This Stand</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </motion.article>
          );
        })}
      </div>

      {/* Mobile Swipe Indicator Dots */}
      <div className="mt-1 mb-6 flex flex-col items-center gap-2 md:hidden">
        <div className="flex items-center justify-center gap-2">
          {FLAGSHIP_STANDS.map((stand, idx) => (
            <button
              key={stand.id}
              type="button"
              aria-label={`View ${stand.name}`}
              onClick={() => scrollToSlide(idx)}
              className={`h-2 cursor-pointer rounded-full transition-all ${
                activeSlide === idx
                  ? "w-6 bg-[#0066FF]"
                  : "w-2 bg-slate-300"
              }`}
            />
          ))}
        </div>
        <p className="font-mono text-[11px] font-medium text-slate-500">
          Swipe to explore all 3 stands →
        </p>
      </div>
    </section>
  );
}
