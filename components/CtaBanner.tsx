"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Rocket } from "lucide-react";

export default function CtaBanner() {
  return (
    <section className="mx-auto w-full max-w-[1320px] px-4 pt-4 pb-12 sm:px-6 sm:pb-16 lg:px-8">
      <motion.div
        initial={{ y: 12 }}
        whileInView={{ y: 0 }}
        viewport={{ once: true, amount: "some" }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="relative flex flex-col items-center justify-between gap-6 overflow-hidden rounded-[28px] bg-gradient-to-r from-[#0052CC] via-[#0066FF] to-[#2B82FF] px-8 py-10 text-white shadow-xl shadow-[#0066FF]/20 sm:px-14 sm:py-12 md:flex-row"
      >
        {/* Subtle Translucent NFC Wave Accent */}
        <svg
          aria-hidden="true"
          viewBox="0 0 320 260"
          fill="none"
          className="pointer-events-none absolute top-1/2 -left-10 h-[260px] w-[320px] -translate-y-1/2 opacity-20 select-none"
        >
          <path
            d="M40 50C95 95 95 165 40 210"
            stroke="#FFFFFF"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M92 26C166 90 166 170 92 234"
            stroke="#FFFFFF"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M148 6C238 84 238 176 148 254"
            stroke="#FFFFFF"
            strokeWidth="12"
            strokeLinecap="round"
          />
        </svg>

        {/* Left: Rocket Graphic + Headline */}
        <div className="relative z-10 flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/25 bg-white/15 shadow-inner">
            <Rocket className="h-7 w-7 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl lg:text-4xl">
              Make Every Tap Count with Tapto!
            </h2>
            <p className="mt-1.5 text-sm text-blue-100/90 sm:text-base">
              Order today and take your business to the next level.
            </p>
          </div>
        </div>

        {/* Right: Crisp White Pill Button */}
        <div className="relative z-10 shrink-0">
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
