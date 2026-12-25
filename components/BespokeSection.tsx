"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import { CUSTOM_GALLERY_IMAGES } from "@/lib/tapto-data";

export default function BespokeSection() {
  return (
    <section
      id="tapto-custom"
      className="w-full py-12 sm:py-16"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        {/* Top Dark-Navy Architectural Feature Block + Spec Summary */}
        <motion.div
          initial={{ y: 12 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-1 gap-6 lg:grid-cols-12"
        >
          {/* Dark Navy Hero Card with Subtle Translucent Cobalt NFC Wave Graphic */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-[28px] bg-[#061530] p-7 text-white shadow-xl sm:p-10 lg:col-span-7">
            {/* Subtle Translucent Cobalt NFC Wave Graphic Curving From Corner */}
            <svg
              aria-hidden="true"
              viewBox="0 0 280 280"
              fill="none"
              className="pointer-events-none absolute -top-6 -right-6 h-[240px] w-[240px] opacity-25 select-none"
            >
              <path
                d="M110 20C170 70 170 150 110 200"
                stroke="#3B82F6"
                strokeWidth="12"
                strokeLinecap="round"
              />
              <path
                d="M162 4C236 68 236 160 162 224"
                stroke="#2563EB"
                strokeWidth="12"
                strokeLinecap="round"
              />
              <path
                d="M214 -12C298 66 298 172 214 250"
                stroke="#60A5FA"
                strokeWidth="12"
                strokeLinecap="round"
              />
            </svg>

            <div className="relative z-10">
              <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 font-mono text-xs font-semibold tracking-wide text-[#93C5FD]">
                Tapto Custom • Bespoke Hardware Studio
              </span>

              <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Tapto Custom — Bespoke Shapes, Menu Cards &amp; Acrylic Glass Cards.
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
                Bespoke die-cut shapes, restaurant table menu stands, and transparent acrylic glass NFC cards built to any design, shape, size, or material—wood, metal, frosted glass, or cast acrylic, all 100% NFC-enabled.
              </p>

              <p className="mt-4 rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-sm font-semibold text-white">
                Custom-built to your brand — any shape, any size, any design. We craft bespoke NFC &amp; QR hardware tailored exclusively for your space.
              </p>
            </div>

            <div className="relative z-10 mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/order?product=custom"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#0066FF] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#0066FF]/25 transition-all hover:-translate-y-0.5 hover:bg-[#0052CC] active:scale-[0.97]"
              >
                <span>Request Custom Build</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <span className="font-mono text-xs text-white/60">
                Includes bespoke proof before production
              </span>
            </div>
          </div>

          {/* Right Floating White Capabilities Card */}
          <div className="flex flex-col justify-between rounded-[28px] border border-white bg-white/95 p-7 shadow-[0_16px_45px_-15px_rgba(0,102,255,0.12)] sm:p-8 lg:col-span-5">
            <div>
              <p className="font-mono text-xs font-semibold tracking-[0.14em] text-[#0066FF] uppercase">
                Bespoke Capabilities
              </p>
              <h2 className="mt-2 text-2xl font-extrabold text-[#071324]">
                Engineered Around Your Brand Identity
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Built for restaurants, hotels, luxury salons, and retail brands looking for signature custom hardware.
              </p>

              <ul className="mt-6 space-y-3.5">
                {[
                  "Acrylic Glass NFC Cards (clear, frosted, or obsidian)",
                  "Restaurant Table Menu Cards & QR Tent Stands",
                  "Custom Die-Cut Brand Shapes & Logomark Silhouettes",
                  "Multi-branch individual QR & NFC link encoding",
                  "Any dimensions, thickness, or material (acrylic, wood, metal)",
                ].map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm font-medium text-[#071324]/85"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EEF4FC] text-[#0066FF]">
                      <Check className="h-3 w-3" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 rounded-2xl border border-slate-100 bg-[#F4F8FF] px-4 py-3 font-mono text-xs font-semibold text-[#071324]">
              Custom Shapes &amp; Sizes • Pan-India Shipping from Bengaluru
            </div>
          </div>
        </motion.div>

        {/* Bottom 3-Column Image-Only Visual Gallery (Zero Captions) */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6">
          {CUSTOM_GALLERY_IMAGES.map((img, idx) => (
            <motion.div
              key={img.src}
              initial={{ y: 12 }}
              whileInView={{ y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{
                duration: 0.35,
                delay: idx * 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="relative aspect-[4/3] overflow-hidden rounded-[24px] border-2 border-white bg-white shadow-[0_16px_40px_-15px_rgba(0,102,255,0.15)] transition-transform duration-300 hover:-translate-y-1"
            >
              <Image
                src={img.src}
                alt={img.alt}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover"
              />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
