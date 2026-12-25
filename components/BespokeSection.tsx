"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import ImageLightbox from "@/components/ImageLightbox";
import { CUSTOM_GALLERY_IMAGES } from "@/lib/tapto-data";

export default function BespokeSection() {
  const [lightboxImage, setLightboxImage] = useState<{
    src: string;
    alt: string;
  } | null>(null);
  return (
    <section
      id="tapto-custom"
      className="w-full pt-6 pb-28 md:pt-14 md:pb-20"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        {/* Top Dark-Navy Architectural Feature Block + Spec Summary */}
        <motion.div
          initial={{ y: 12 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-1 gap-5 md:gap-6 lg:grid-cols-12"
        >
          {/* Dark Navy Hero Card with Subtle Translucent Cobalt NFC Wave Graphic */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-[24px] bg-[#061530] p-5 text-white shadow-lg md:rounded-[28px] md:p-10 lg:col-span-7">
            {/* Subtle Translucent Cobalt NFC Wave Graphic Curving From Corner */}
            <svg
              aria-hidden="true"
              viewBox="0 0 280 280"
              fill="none"
              className="pointer-events-none absolute -top-6 -right-6 h-[200px] w-[200px] opacity-20 select-none md:h-[240px] md:w-[240px]"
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
              <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3 py-1 font-mono text-[11px] font-semibold tracking-wide text-[#93C5FD]">
                Tapto Custom • Bespoke Studio
              </span>

              <h1 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl md:mt-5 md:text-4xl">
                Tapto Custom — Bespoke Shapes, Menu Cards &amp; Acrylic Glass Cards.
              </h1>

              <p className="mt-3 max-w-2xl text-[13px] leading-relaxed text-white/75 sm:text-base md:mt-4">
                Bespoke die-cut shapes, restaurant table menu stands, and transparent acrylic glass NFC cards built to any design, shape, size, or material—all 100% NFC-enabled.
              </p>
            </div>

            <div className="relative z-10 mt-5 flex flex-wrap items-center gap-3 md:mt-8 md:gap-4">
              <Link
                href="/order?product=custom"
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#0066FF] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-[#0066FF]/25 transition-all hover:-translate-y-0.5 hover:bg-[#0052CC] active:scale-[0.97] sm:w-auto"
              >
                <span>Request Custom Build</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <span className="font-mono text-[11px] text-white/60">
                Includes bespoke proof before production
              </span>
            </div>
          </div>

          {/* Right Crisp White Capabilities Card */}
          <div className="flex flex-col justify-between rounded-[24px] border border-slate-200/80 bg-white p-5 shadow-[0_12px_36px_-14px_rgba(0,102,255,0.10)] md:rounded-[28px] md:p-8 lg:col-span-5">
            <div>
              <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-[#0066FF] uppercase">
                Bespoke Capabilities
              </p>
              <h2 className="mt-1.5 text-xl font-extrabold text-[#071324] md:mt-2 md:text-2xl">
                Engineered Around Your Brand Identity
              </h2>
              <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600 md:mt-2 md:text-sm">
                Built for restaurants, hotels, salons, and retail brands looking for signature custom hardware.
              </p>

              <ul className="mt-4 space-y-2.5 md:mt-6">
                {[
                  "Acrylic Glass NFC Cards (clear, frosted, or obsidian)",
                  "Restaurant Table Menu Cards & QR Tent Stands",
                  "Custom Die-Cut Brand Shapes & Logomark Silhouettes",
                  "Multi-branch individual QR & NFC link encoding",
                  "Any dimensions or material (acrylic, wood, metal)",
                ].map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-[13px] font-medium text-[#071324]/85 sm:text-sm"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EEF4FC] text-[#0066FF]">
                      <Check className="h-3 w-3" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5 rounded-xl border border-slate-100 bg-[#F4F8FF] px-3.5 py-2.5 font-mono text-[11px] font-semibold text-[#071324] md:mt-8 md:px-4 md:py-3 md:text-xs">
              Custom Shapes &amp; Sizes • Pan-India Shipping from Bengaluru
            </div>
          </div>
        </motion.div>

        {/* Bottom 4-Column Visual Gallery: Smooth Horizontal Swipe Carousel on Mobile / Responsive Grid on Desktop */}
        <div className="no-scrollbar -mx-4 mt-6 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-4 pb-2 md:mx-0 md:mt-8 md:grid md:grid-cols-2 md:gap-5 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-4">
          {CUSTOM_GALLERY_IMAGES.map((img, idx) => (
            <motion.button
              key={img.src}
              type="button"
              onClick={() => setLightboxImage({ src: img.src, alt: img.alt })}
              aria-label={`View larger image: ${img.alt}`}
              initial={{ y: 12 }}
              whileInView={{ y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{
                duration: 0.35,
                delay: idx * 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="group relative aspect-[4/3] min-w-[82vw] shrink-0 snap-center cursor-zoom-in overflow-hidden rounded-[20px] border-2 border-white bg-white shadow-[0_12px_32px_-12px_rgba(0,102,255,0.14)] transition-transform duration-300 hover:-translate-y-1 md:min-w-0 md:rounded-[24px]"
            >
              <Image
                src={img.src}
                alt={img.alt}
                fill
                loading="lazy"
                sizes="(max-width: 768px) 82vw, (max-width: 1024px) 50vw, 25vw"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </motion.button>
          ))}
        </div>
      </div>

      <ImageLightbox
        src={lightboxImage?.src ?? null}
        alt={lightboxImage?.alt}
        caption={lightboxImage?.alt}
        onClose={() => setLightboxImage(null)}
      />
    </section>
  );
}
