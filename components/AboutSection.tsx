"use client";

import React from "react";

const STATS = [
  {
    value: "500+",
    title: "Stands Sold & Delivered",
    subtitle: "Since October 2026",
  },
  {
    value: "200+",
    title: "Partner Locations",
    subtitle: "Cafes, salons & retail",
  },
  {
    value: '6" × 4"',
    title: "Standard Footprint",
    subtitle: "Plus any custom size/material",
  },
  {
    value: "100% NFC",
    title: "Smart Enabled",
    subtitle: "₹0 monthly subscription",
  },
] as const;

export default function AboutSection() {
  return (
    <section
      id="about-us"
      className="mx-auto w-full max-w-[1320px] scroll-mt-20 bg-white px-4 py-20 sm:px-6 md:py-28 lg:px-8"
    >
      <div className="swiss-card grid grid-cols-1 items-center gap-10 rounded-[36px] p-8 sm:p-12 lg:grid-cols-12 lg:gap-14 lg:p-16">
        {/* Left Column: Brand Story & Hardware Philosophy */}
        <div className="lg:col-span-7">
          <p className="font-mono text-xs font-semibold tracking-[0.14em] text-[#0066FF] uppercase">
            ABOUT TAPTO • BENGALURU, INDIA
          </p>

          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#071324] sm:text-4xl lg:text-5xl lg:leading-[1.12]">
            Launched in October 2026. Trusted Across 200+ Locations Today.
          </h2>

          <div className="mt-6 space-y-4 text-sm leading-relaxed text-[#071324]/75 sm:text-base">
            <p>
              Founded in Bengaluru by V S Mohammed Yusuf in October 2026, Tapto set out to replace clunky checkout friction with effortless one-tap interactions. Since October 2026, we have scaled across{" "}
              <strong className="font-semibold text-[#071324]">
                200+ cafes, restaurants, salons, and retail locations
              </strong>
              , delivering{" "}
              <strong className="font-semibold text-[#071324]">
                500+ smart stands
              </strong>{" "}
              to date backed by overwhelmingly positive client reviews.
            </p>

            <p>
              Our flagship lineup is precision-built in a compact{" "}
              <strong className="font-semibold text-[#071324]">
                6&quot; × 4&quot; L-bend standard footprint
              </strong>{" "}
              engineered for busy billing desks and dining tables. Need something uniquely yours? Our{" "}
              <strong className="font-semibold text-[#071324]">
                Tapto Custom
              </strong>{" "}
              studio builds bespoke hardware in{" "}
              <strong className="font-semibold text-[#071324]">
                any size, any shape, and any material
              </strong>{" "}
              you envision—from transparent acrylic and frosted glass to wood, metal, or custom die-cut brand silhouettes.
            </p>

            <p>
              Every single standard and custom piece can be{" "}
              <strong className="font-semibold text-[#071324]">
                fully NFC-enabled
              </strong>{" "}
              alongside crisp QR redundancy—requiring zero batteries, zero app downloads, and zero recurring monthly subscriptions.
            </p>
          </div>
        </div>

        {/* Right Column: 2x2 Metric Bento Grid + Trust Highlight Bar */}
        <div className="lg:col-span-5">
          <div className="grid grid-cols-2 gap-4 sm:gap-5">
            {STATS.map((stat) => (
              <div
                key={stat.title}
                className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-5 transition-colors hover:border-[#0066FF]/40 sm:p-7"
              >
                <p className="font-mono text-2xl font-extrabold tracking-tight text-[#071324] sm:text-4xl">
                  {stat.value}
                </p>
                <p className="mt-2 text-xs font-bold text-[#071324] sm:text-sm">
                  {stat.title}
                </p>
                <p className="mt-1 text-[11px] font-medium text-[#071324]/60 sm:text-xs">
                  {stat.subtitle}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#0066FF]/15 bg-[#EEF4FC] p-4">
            <span className="text-xs font-bold text-[#071324] sm:text-sm">
              Established October 2026 • Trusted by 200+ Business Locations
            </span>
            <span className="rounded-full bg-white px-3 py-1 font-mono text-[11px] font-bold text-[#0066FF] shadow-xs">
              ★★★★★ Top-Rated Local Hardware
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
