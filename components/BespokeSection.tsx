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
      className="w-full bg-[#F4F7FB] py-12 sm:py-16"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        {/* Top Dark-Navy Architectural Feature Block + Spec Summary */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-1 gap-6 lg:grid-cols-12"
        >
          {/* Dark Navy Feature Card */}
          <div className="flex flex-col justify-between rounded-[28px] bg-[#071324] p-7 text-white sm:p-10 lg:col-span-7">
            <div>
              <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 font-mono text-xs font-semibold tracking-wide text-[#93C5FD]">
                Tapto Custom • Bespoke Hardware Studio
              </span>

              <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Tapto Custom — Bespoke Shapes, Menu Cards &amp; Acrylic Glass Cards.
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
                Bespoke die-cut shapes, restaurant table menu stands, and transparent acrylic glass NFC cards built to any design, shape, size, or material—wood, metal, frosted glass, or cast acrylic, all NFC-enabled.
              </p>

              <p className="mt-4 rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-sm font-semibold text-white">
                Custom-built to your brand — any shape, any size, any design. We craft bespoke NFC &amp; QR hardware tailored exclusively for your space.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/order?product=custom"
                className="swiss-btn-primary inline-flex min-h-[48px] items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold active:scale-[0.97]"
              >
                <span>Order Tapto Custom</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <span className="font-mono text-xs text-white/60">
                Includes bespoke CAD proof before production
              </span>
            </div>
          </div>

          {/* Right Crisp White Specification Card */}
          <div className="swiss-card flex flex-col justify-between rounded-[28px] p-7 sm:p-8 lg:col-span-5">
            <div>
              <p className="font-mono text-xs font-semibold tracking-[0.14em] text-[#0066FF] uppercase">
                Bespoke Capabilities
              </p>
              <h2 className="mt-2 text-2xl font-extrabold text-[#071324]">
                Engineered Around Your Brand Identity
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#071324]/70">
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

            <div className="mt-8 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 font-mono text-xs font-semibold text-[#071324]">
              Custom Shapes &amp; Sizes • Pan-India Shipping from Bengaluru
            </div>
          </div>
        </motion.div>

        {/* Clean 3-Column Visual Showcase Grid (Pure Images Only) */}
        <div className="mt-6 grid grid-cols-3 gap-2.5 sm:gap-6">
          {CUSTOM_GALLERY_IMAGES.map((img, idx) => (
            <motion.div
              key={img.src}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.4,
                delay: idx * 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-transform duration-300 hover:-translate-y-1 sm:rounded-[28px]"
            >
              <Image
                src={img.src}
                alt={img.alt}
                fill
                loading="lazy"
                sizes="(max-width: 768px) 33vw, 33vw"
                className="object-cover"
              />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
