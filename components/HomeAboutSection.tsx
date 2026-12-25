"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, HelpCircle } from "lucide-react";

const HOME_STATS = [
  { value: "500+", label: "Stands Sold" },
  { value: "200+", label: "Locations" },
  { value: '6" × 4"', label: "+ Custom Builds" },
  { value: "100% NFC", label: "Enabled" },
] as const;

export default function HomeAboutSection() {
  return (
    <section
      id="about-tapto"
      className="mx-auto w-full max-w-[1320px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8"
    >
      <motion.div
        initial={{ y: 12 }}
        whileInView={{ y: 0 }}
        viewport={{ once: true, amount: "some" }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="grid grid-cols-1 items-center gap-8 rounded-[32px] border border-white bg-white/95 p-7 shadow-[0_16px_45px_-15px_rgba(0,102,255,0.12)] sm:p-12 lg:grid-cols-12 lg:gap-12"
      >
        {/* Left: Story Copy & Route Links */}
        <div className="lg:col-span-7">
          <span className="font-mono text-xs font-bold tracking-[0.14em] text-[#0066FF] uppercase">
            ABOUT TAPTO · BENGALURU
          </span>

          <h2 className="mt-2.5 text-2xl leading-tight font-extrabold tracking-tight text-[#071324] sm:text-4xl">
            Launched in October 2026. Trusted Across 200+ Locations.
          </h2>

          <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
            Founded in Bengaluru by{" "}
            <strong className="font-semibold text-[#071324]">
              V S Mohammed Yusuf
            </strong>
            , Tapto set out to replace clunky checkout friction with effortless
            one-tap smart hardware—delivering{" "}
            <strong className="font-semibold text-[#071324]">
              500+ stands across 200+ cafes, salons, and retail venues
            </strong>{" "}
            in just months. Our flagship stands use a compact{" "}
            <strong className="font-semibold text-[#071324]">
              6&quot; × 4&quot; L-bend acrylic footprint
            </strong>
            , while{" "}
            <strong className="font-semibold text-[#071324]">
              Tapto Custom
            </strong>{" "}
            builds bespoke NFC hardware in any shape, size, or material.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href="/about"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#071324] px-6 py-2.5 text-xs font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-[#0F2342] active:scale-[0.97] sm:text-sm"
            >
              <span>Read Full Story</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href="/faq"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-xs font-semibold text-[#071324] transition-all hover:-translate-y-0.5 hover:border-[#0066FF]/40 hover:text-[#0066FF] active:scale-[0.97] sm:text-sm"
            >
              <HelpCircle className="h-4 w-4 text-[#0066FF]" />
              <span>Have Questions? View FAQs</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Right: Compact 2x2 Stat Pills */}
        <div className="lg:col-span-5">
          <div className="grid grid-cols-2 gap-3.5 sm:gap-4">
            {HOME_STATS.map((stat) => (
              <div
                key={stat.value}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#0066FF]/35"
              >
                <p className="font-mono text-2xl font-extrabold tracking-tight text-[#0066FF] sm:text-3xl">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs font-bold text-[#071324] sm:text-sm">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
