"use client";

import React from "react";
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
  return (
    <section
      id="stands"
      className="mx-auto w-full max-w-[1320px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
    >
      {/* Editorial Section Header */}
      <motion.div
        initial={{ y: 12 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="mb-10 flex flex-col items-center text-center"
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-white bg-white/95 px-4 py-1.5 font-mono text-[11px] font-bold tracking-[0.14em] text-[#0066FF] uppercase shadow-xs">
          <span className="h-1.5 w-1.5 rounded-full bg-[#0066FF]" />
          <span>FLAGSHIP HARDWARE • 6&quot; × 4&quot; L-BEND</span>
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#071324] sm:text-5xl">
          Three Countertop Essentials
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
          Precision 6&quot; × 4&quot; L-bend cast acrylic stands available for single-unit or multi-branch orders. Ready to tap out of the box.
        </p>
      </motion.div>

      {/* 3-Column Card Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-8">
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
              className="group flex flex-col justify-between rounded-[28px] border border-white bg-white/95 p-6 shadow-[0_16px_45px_-15px_rgba(0,102,255,0.12)] transition-all duration-300 hover:-translate-y-1.5"
            >
              <div>
                {/* Crisp Soft-Blue Square Studio Preview Stage */}
                <div className="relative flex aspect-square w-full items-center justify-center rounded-2xl bg-gradient-to-b from-[#F4F8FF] to-[#E6F0FF] p-6">
                  <Image
                    src={stand.cardImage}
                    alt={`${stand.name} — 6×4 inch L-bend acrylic NFC and QR counter stand by Tapto Bengaluru`}
                    width={540}
                    height={540}
                    className="h-full w-full object-contain drop-shadow-[0_18px_28px_rgba(7,19,36,0.10)] transition-transform duration-300 group-hover:scale-105"
                  />
                  {stand.badge && (
                    <span
                      className={`absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[10px] font-bold tracking-wider uppercase ${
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

                <p className="mt-5 font-mono text-[11px] font-semibold text-[#0066FF]">
                  {stand.dimensions}
                </p>
                <h2 className="mt-1.5 text-xl font-extrabold tracking-tight text-[#071324]">
                  {stand.name}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {stand.description}
                </p>
              </div>

              <div className="mt-6 border-t border-slate-100 pt-5">
                <Link
                  href={`/order?product=${productSlug}`}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#0066FF] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-[#0066FF]/20 transition-all hover:bg-[#0052CC] active:scale-[0.97]"
                >
                  <span>Order This Stand</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
