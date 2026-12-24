"use client";

import React from "react";
import { motion } from "framer-motion";

const STATS = [
  {
    value: "500+",
    title: "Stands Delivered",
    subtitle: "Since October 2026",
  },
  {
    value: "200+",
    title: "Partner Venues",
    subtitle: "Cafes, salons & retail",
  },
  {
    value: '6" × 4"',
    title: "Standard + Custom",
    subtitle: "Any size, shape or material",
  },
  {
    value: "100% NFC",
    title: "₹0 Monthly Fee",
    subtitle: "Zero apps or batteries",
  },
] as const;

export default function AboutSection() {
  return (
    <section
      id="about-us"
      className="mx-auto w-full max-w-[1320px] scroll-mt-20 bg-white px-4 py-12 sm:px-6 sm:py-20 lg:px-8"
    >
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="grid grid-cols-1 items-center gap-8 rounded-[28px] border border-slate-200/80 bg-white p-6 shadow-[0_20px_40px_-15px_rgba(7,19,36,0.06)] sm:rounded-[36px] sm:p-12 lg:grid-cols-12 lg:gap-14 lg:p-16"
      >
        {/* Left Column: Concise Scannable Brand Story */}
        <div className="lg:col-span-7">
          <p className="text-[11px] font-bold tracking-wider text-[#0066FF] uppercase">
            ABOUT TAPTO • BENGALURU
          </p>

          <h1 className="mt-2 text-2xl leading-tight font-extrabold tracking-tight text-[#071324] sm:text-4xl lg:text-5xl lg:leading-[1.12]">
            Launched in October 2026. Trusted Across 200+ Locations.
          </h1>

          <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600 sm:mt-6 sm:space-y-4 sm:text-base">
            <p>
              Founded in Bengaluru by V S Mohammed Yusuf in October 2026, Tapto set out to replace clunky checkout friction with effortless one-tap interactions—scaling to{" "}
              <strong className="font-semibold text-[#071324]">
                200+ partner venues
              </strong>{" "}
              and{" "}
              <strong className="font-semibold text-[#071324]">
                500+ stands delivered
              </strong>{" "}
              with strong client reviews.
            </p>

            <p>
              Our flagship stands use a compact{" "}
              <strong className="font-semibold text-[#071324]">
                6&quot; × 4&quot; standard L-bend footprint
              </strong>
              , while{" "}
              <strong className="font-semibold text-[#071324]">
                Tapto Custom
              </strong>{" "}
              crafts bespoke hardware in{" "}
              <strong className="font-semibold text-[#071324]">
                any size, shape, or material
              </strong>
              —from acrylic and frosted glass to wood, metal, and die-cut silhouettes—all{" "}
              <strong className="font-semibold text-[#071324]">
                100% NFC-enabled
              </strong>{" "}
              with ₹0 monthly fees.
            </p>
          </div>
        </div>

        {/* Right Column: 2x2 Uniform Stat Grid */}
        <div className="lg:col-span-5">
          <div className="grid grid-cols-2 gap-3 sm:gap-5">
            {STATS.map((stat, idx) => (
              <motion.div
                key={stat.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.35,
                  delay: idx * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-4 transition-all hover:-translate-y-0.5 hover:border-[#0066FF]/40 sm:p-6"
              >
                <p className="font-mono text-2xl font-extrabold tracking-tight text-[#071324] sm:text-3xl">
                  {stat.value}
                </p>
                <p className="mt-1.5 text-xs font-bold text-[#071324] sm:text-sm">
                  {stat.title}
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-slate-500 sm:text-xs">
                  {stat.subtitle}
                </p>
              </motion.div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#0066FF]/15 bg-[#EEF4FC] p-3.5 sm:mt-5 sm:p-4">
            <span className="text-xs font-bold text-[#071324] sm:text-sm">
              Established Oct 2026 • 200+ Locations
            </span>
            <span className="rounded-full bg-white px-2.5 py-1 font-mono text-[10px] font-bold text-[#0066FF] shadow-xs sm:text-[11px]">
              ★★★★★ Top-Rated Hardware
            </span>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
