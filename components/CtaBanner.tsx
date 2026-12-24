"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

export default function CtaBanner() {
  return (
    <section className="mx-auto w-full max-w-[1320px] px-4 pt-4 pb-12 sm:px-6 sm:pb-16 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative flex flex-col items-center justify-between gap-6 overflow-hidden rounded-[28px] bg-[#061530] px-8 py-10 sm:px-14 sm:py-12 md:flex-row"
      >
        {/* Left Subtle Translucent Cobalt NFC Arc Waves */}
        <svg
          aria-hidden="true"
          viewBox="0 0 320 260"
          fill="none"
          className="pointer-events-none absolute top-1/2 -left-8 h-[260px] w-[320px] -translate-y-1/2 opacity-25 select-none"
        >
          <path
            d="M40 50C95 95 95 165 40 210"
            stroke="#3B82F6"
            strokeWidth="14"
            strokeLinecap="round"
          />
          <path
            d="M92 26C166 90 166 170 92 234"
            stroke="#3B82F6"
            strokeWidth="14"
            strokeLinecap="round"
          />
          <path
            d="M148 6C238 84 238 176 148 254"
            stroke="#2563EB"
            strokeWidth="14"
            strokeLinecap="round"
          />
        </svg>

        {/* Center-Left Text */}
        <div className="relative z-10 text-center md:text-left">
          <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl lg:text-4xl">
            Make Every Tap Count with Tapto!
          </h2>
          <p className="mt-2 text-sm text-blue-100/80 sm:text-base">
            Order today and take your business to the next level.
          </p>
        </div>

        {/* Right: Curved Arrow Accent + Bold White Pill Button */}
        <div className="relative z-10 flex shrink-0 items-center gap-4">
          <svg
            aria-hidden="true"
            viewBox="0 0 72 36"
            fill="none"
            className="hidden h-8 w-16 text-[#38BDF8]/80 lg:block"
          >
            <path
              d="M4 28C22 8 44 8 64 20"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeDasharray="4 4"
            />
            <path
              d="M57 12L66 21L54 24"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          <Link
            href="/order"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-8 py-4 text-sm font-bold text-[#0066FF] shadow-lg transition-all hover:-translate-y-0.5 hover:bg-blue-50 active:scale-[0.97] sm:text-base"
          >
            <span>Order Now</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
