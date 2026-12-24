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
    const cardWidth = el.firstElementChild
      ? (el.firstElementChild as HTMLElement).offsetWidth + 16
      : 300;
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
      className="mx-auto w-full max-w-[1320px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
    >
      {/* Editorial Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="mb-8 flex flex-col justify-between gap-3 border-b border-[#E2E8F0] pb-5 md:mb-10 md:flex-row md:items-end md:pb-6"
      >
        <div>
          <p className="font-mono text-xs font-semibold tracking-[0.14em] text-[#0066FF] uppercase">
            Core Flagship Hardware
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#071324] sm:text-4xl">
            Three Countertop Essentials
          </h1>
        </div>
        <p className="max-w-md text-xs leading-relaxed text-[#071324]/70 sm:text-sm">
          Precision 6&quot; × 4&quot; L-bend cast acrylic stands available for single-unit or multi-branch orders. Ready to tap out of the box.
        </p>
      </motion.div>

      {/* Mobile Swipeable Snap-Carousel / Desktop 3-Column Grid */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 md:mx-0 md:grid md:grid-cols-3 md:gap-8 md:overflow-visible md:px-0 md:pb-0"
      >
        {FLAGSHIP_STANDS.map((stand, idx) => {
          const isNew = stand.badgeVariant === "newly-launched";
          const productSlug = ORDER_QUERY_MAP[stand.id];
          return (
            <motion.article
              key={stand.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.4,
                delay: idx * 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="group swiss-card-hover flex min-w-[82vw] max-w-[330px] shrink-0 snap-center flex-col justify-between rounded-3xl p-5 hover:-translate-y-1 sm:p-6 md:min-w-0 md:max-w-none"
            >
              <div>
                {/* Apple-Style 3D L-Bend Cutout Stage */}
                <div className="relative flex aspect-square w-full items-center justify-center rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 sm:p-6">
                  <Image
                    src={stand.cardImage}
                    alt={`${stand.name} — 6×4 inch L-bend acrylic NFC and QR counter stand by Tapto Bengaluru`}
                    width={540}
                    height={540}
                    loading="lazy"
                    className="h-full w-full object-contain drop-shadow-[0_18px_28px_rgba(7,19,36,0.10)] transition-transform duration-300 group-hover:scale-105"
                  />
                  {stand.badge && (
                    <span
                      className={`absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[10px] font-bold tracking-wider uppercase sm:top-3.5 sm:left-3.5 ${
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

                <p className="mt-4 font-mono text-[11px] font-semibold text-[#0066FF] sm:mt-5">
                  {stand.dimensions}
                </p>
                <h2 className="mt-1 text-lg font-extrabold tracking-tight text-[#071324] sm:mt-1.5 sm:text-xl">
                  {stand.name}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[#071324]/70 sm:mt-2 sm:text-sm">
                  {stand.description}
                </p>
              </div>

              <div className="mt-5 border-t border-[#E2E8F0] pt-4 sm:mt-6">
                <Link
                  href={`/order?product=${productSlug}`}
                  className="swiss-btn-primary inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full py-2.5 text-sm font-semibold active:scale-[0.97] sm:py-3"
                >
                  <span>Order This Stand</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </motion.article>
          );
        })}
      </div>

      {/* Subtle Mobile Swipe Indicator Dots */}
      <div className="mt-1 flex items-center justify-center gap-2 md:hidden">
        {FLAGSHIP_STANDS.map((stand, idx) => (
          <button
            key={stand.id}
            type="button"
            aria-label={`View ${stand.name}`}
            onClick={() => scrollToSlide(idx)}
            className={`h-2 cursor-pointer rounded-full transition-all ${
              activeSlide === idx
                ? "w-6 bg-[#0066FF]"
                : "w-2 bg-[#CBD5E1]"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
