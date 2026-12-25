"use client";

import React from "react";
import { motion } from "framer-motion";
import { TrendingUp, Wifi } from "lucide-react";
import AnimatedCounter from "@/components/AnimatedCounter";

export default function HomeStatsStrip() {
  return (
    <section
      aria-label="Tapto Sales and Hardware Milestones"
      className="mx-auto w-full max-w-[1320px] px-4 pb-10 sm:px-6 md:pb-14 lg:px-8"
    >
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-6">
        {/* Card 1: 500+ Stands Delivered */}
        <motion.div
          initial={{ y: 12 }}
          whileInView={{ y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-row items-center gap-4 rounded-[20px] border border-white bg-white/95 p-4 text-left shadow-[0_12px_40px_-12px_rgba(0,102,255,0.10)] transition-all hover:-translate-y-1 hover:border-[#0066FF]/35 md:flex-col md:items-start md:rounded-[24px] md:p-6"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EEF4FC] text-[#0066FF]">
            <Wifi className="h-5 w-5 rotate-90" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-[#071324] md:mt-2 md:text-2xl">
              <AnimatedCounter target={500} suffix="+" triggerOnMount={false} />{" "}
              Stands Delivered
            </h2>
            <p className="mt-0.5 text-xs leading-snug text-slate-600 md:mt-1.5 md:text-sm md:leading-relaxed">
              Trusted by cafes, salons &amp; retail counters since October 2026.
            </p>
          </div>
        </motion.div>

        {/* Card 2: 200+ Partner Locations */}
        <motion.div
          initial={{ y: 12 }}
          whileInView={{ y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.35, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-row items-center gap-4 rounded-[20px] border border-white bg-white/95 p-4 text-left shadow-[0_12px_40px_-12px_rgba(0,102,255,0.10)] transition-all hover:-translate-y-1 hover:border-[#0066FF]/35 md:flex-col md:items-start md:rounded-[24px] md:p-6"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EEF4FC]">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-5 w-5"
            >
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
          </div>
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-[#071324] md:mt-2 md:text-2xl">
              <AnimatedCounter target={200} suffix="+" triggerOnMount={false} />{" "}
              Partner Locations
            </h2>
            <p className="mt-0.5 text-xs leading-snug text-slate-600 md:mt-1.5 md:text-sm md:leading-relaxed">
              Serving businesses across Bengaluru and India with instant reviews.
            </p>
          </div>
        </motion.div>

        {/* Card 3: ₹0 Monthly Fee */}
        <motion.div
          initial={{ y: 12 }}
          whileInView={{ y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.35, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-row items-center gap-4 rounded-[20px] border border-white bg-white/95 p-4 text-left shadow-[0_12px_40px_-12px_rgba(0,102,255,0.10)] transition-all hover:-translate-y-1 hover:border-[#0066FF]/35 md:flex-col md:items-start md:rounded-[24px] md:p-6"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EEF4FC] text-[#0066FF]">
            <TrendingUp className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-[#071324] md:mt-2 md:text-2xl">
              ₹0 Monthly Fee
            </h2>
            <p className="mt-0.5 text-xs leading-snug text-slate-600 md:mt-1.5 md:text-sm md:leading-relaxed">
              One-time purchase. Zero apps, zero batteries, lifetime NFC.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
