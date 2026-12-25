"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { TAPTO_FAQS } from "@/lib/tapto-data";

export default function FaqSection({
  headingAs = "h2",
}: {
  headingAs?: "h1" | "h2";
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const HeadingTag = headingAs;

  return (
    <section
      id="faq"
      className="mx-auto w-full max-w-[1320px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
    >
      <motion.div
        initial={{ y: 12 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto max-w-3xl"
      >
        <div className="mb-8 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white bg-white/95 px-4 py-1.5 font-mono text-[11px] font-bold tracking-[0.14em] text-[#0066FF] uppercase shadow-xs">
            <span className="h-1.5 w-1.5 rounded-full bg-[#0066FF]" />
            <span>WHY TAPTO?</span>
          </span>
          <HeadingTag className="mt-4 text-3xl font-extrabold tracking-tight text-[#071324] sm:text-5xl">
            Everything About Tapto NFC Stands
          </HeadingTag>
          <p className="mt-2.5 text-sm text-slate-600 sm:text-base">
            Clear answers on NFC compatibility, setup, custom builds, and Bangalore dispatch.
          </p>
        </div>

        <div className="space-y-3.5">
          {TAPTO_FAQS.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={faq.question}
                className="overflow-hidden rounded-2xl border border-white bg-white/95 shadow-[0_6px_24px_rgba(0,102,255,0.06)] transition-all hover:border-[#0066FF]/30"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="flex min-h-[56px] w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
                >
                  <span className="text-sm font-bold text-[#071324] sm:text-base">
                    {faq.question}
                  </span>
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors ${
                      isOpen
                        ? "bg-[#0066FF] text-white"
                        : "bg-[#EEF4FC] text-[#0066FF]"
                    }`}
                  >
                    <Plus
                      className={`h-4 w-4 transition-transform duration-200 ${
                        isOpen ? "rotate-45" : ""
                      }`}
                    />
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-slate-100 bg-[#F8FAFC] px-5 py-4 text-xs leading-relaxed text-slate-600 sm:px-6 sm:text-sm">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </motion.div>
    </section>
  );
}
