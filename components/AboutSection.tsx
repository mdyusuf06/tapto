"use client";

import React from "react";
import { motion } from "framer-motion";
import CtaBanner from "@/components/CtaBanner";

const STATS = [
  {
    value: "500+",
    title: "Stands Delivered",
    subtitle: "Since October 2026",
  },
  {
    value: "200+",
    title: "Partner Locations",
    subtitle: "Cafes, salons & retail",
  },
  {
    value: "0.2s",
    title: "Tap Response",
    subtitle: "iOS & Android native",
  },
  {
    value: "₹0/mo",
    title: "Lifetime NFC",
    subtitle: "Zero batteries or apps",
  },
] as const;

export default function AboutSection() {
  return (
    <div id="about-us" className="w-full scroll-mt-20">
      <section className="mx-auto w-full max-w-[1320px] px-4 pt-12 pb-6 sm:px-6 sm:pt-16 lg:px-8">
        <motion.div
          initial={{ y: 12 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-[32px] border border-white bg-white/95 p-8 shadow-[0_20px_50px_-15px_rgba(0,102,255,0.12)] sm:p-12"
        >
          <span className="inline-flex items-center gap-2 rounded-full bg-[#EEF4FC] px-3.5 py-1.5 font-mono text-[11px] font-bold tracking-[0.14em] text-[#0066FF] uppercase">
            ABOUT TAPTO • BENGALURU
          </span>

          <h1 className="mt-4 max-w-3xl text-3xl leading-tight font-extrabold tracking-tight text-[#071324] sm:text-4xl lg:text-5xl lg:leading-[1.12]">
            Launched in October 2026. Trusted Across 200+ Locations.
          </h1>

          <div className="mt-5 grid grid-cols-1 gap-4 text-sm leading-relaxed text-slate-600 sm:mt-6 sm:text-base lg:grid-cols-2 lg:gap-8">
            <p>
              Founded in Bengaluru by{" "}
              <strong className="font-semibold text-[#071324]">
                V S Mohammed Yusuf
              </strong>{" "}
              in October 2026, Tapto set out to replace clunky checkout friction
              with effortless one-tap interactions—scaling to{" "}
              <strong className="font-semibold text-[#071324]">
                200+ partner locations
              </strong>{" "}
              and{" "}
              <strong className="font-semibold text-[#071324]">
                500+ stands delivered
              </strong>{" "}
              across cafes, salons, and retail businesses.
            </p>

            <p>
              Our flagship stands use a compact{" "}
              <strong className="font-semibold text-[#071324]">
                6&quot; × 4&quot; standard L-bend acrylic footprint
              </strong>
              , while{" "}
              <strong className="font-semibold text-[#071324]">
                Tapto Custom
              </strong>{" "}
              crafts bespoke NFC-enabled hardware in{" "}
              <strong className="font-semibold text-[#071324]">
                any size, shape, or material
              </strong>
              —from frosted glass and wood to brushed metal and custom die-cut
              brand silhouettes.
            </p>
          </div>

          {/* 4 Floating Stat Tiles */}
          <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {STATS.map((stat, idx) => (
              <motion.div
                key={stat.title}
                initial={{ y: 12 }}
                animate={{ y: 0 }}
                transition={{
                  duration: 0.35,
                  delay: idx * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="rounded-2xl border border-slate-100 bg-gradient-to-b from-[#F4F8FF] to-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#0066FF]/35 sm:p-6"
              >
                <p className="font-mono text-2xl font-extrabold tracking-tight text-[#0066FF] sm:text-3xl">
                  {stat.value}
                </p>
                <p className="mt-1.5 text-sm font-bold text-[#071324]">
                  {stat.title}
                </p>
                <p className="mt-0.5 text-xs font-medium text-slate-500">
                  {stat.subtitle}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      <CtaBanner />
    </div>
  );
}
