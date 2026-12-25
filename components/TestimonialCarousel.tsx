"use client";

import React, { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Star } from "lucide-react";

interface TestimonialItem {
  id: string;
  brand: string;
  location: string;
  standModel: string;
  quote: string;
  image: string;
}

const TESTIMONIALS: TestimonialItem[] = [
  {
    id: "play-salon",
    brand: "Play Salon Indiranagar",
    location: "Indiranagar, Bengaluru",
    standModel: "Tapto Custom + Tapto Duo",
    quote:
      "Every guest at our billing desk notices the custom Play stand immediately. A quick tap before they step out has turned our post-appointment checkouts into steady 5-star Google reviews and Instagram follows.",
    image: "/assets/clients/client-1.jpeg",
  },
  {
    id: "big-bean-cafe",
    brand: "Big Bean Café",
    location: "Bengaluru",
    standModel: "Tapto Duo & Google Review Stands",
    quote:
      "Customers used to forget leaving a review once they walked out. With Tapto sitting right on the counter and tables, guests tap once and drop a review in seconds without downloading any app.",
    image: "/assets/clients/client-6.jpeg",
  },
  {
    id: "toni-and-guy",
    brand: "Toni & Guy Essensuals",
    location: "Jayanagar, Bengaluru",
    standModel: "Tapto Duo (Google Review + Instagram)",
    quote:
      "The finish blends cleanly into our reception aesthetic while giving clients an effortless dual tap for Google reviews and our salon handle.",
    image: "/assets/clients/client-2.jpeg",
  },
  {
    id: "blr-brewing-co",
    brand: "BLR Brewing Co",
    location: "Bengaluru",
    standModel: "Tapto Duo Custom Branded Stand",
    quote:
      "Peak weekend rush leaves zero time to spell out Wi-Fi menus or review links. Tapto stands handle hundreds of taps effortlessly with zero charging or maintenance.",
    image: "/assets/clients/client-3.jpeg",
  },
  {
    id: "manah-cafe",
    brand: "Manah Café & Pilates",
    location: "Bengaluru",
    standModel: "Tapto's Google Review Stand",
    quote:
      "Clean, compact 6×4 inch counter footprint that matches our studio space and helps every visitor leave feedback before leaving.",
    image: "/assets/clients/client-4.jpeg",
  },
];

export default function TestimonialCarousel() {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = TESTIMONIALS[activeIdx];

  const handlePrev = () => {
    setActiveIdx((prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);
  };

  const handleNext = () => {
    setActiveIdx((prev) => (prev + 1) % TESTIMONIALS.length);
  };

  return (
    <section
      aria-label="Client Testimonials"
      className="mx-auto w-full max-w-[1320px] px-4 py-8 sm:px-6 sm:py-12 lg:px-8"
    >
      <motion.div
        initial={{ y: 12 }}
        whileInView={{ y: 0 }}
        viewport={{ once: true, amount: "some" }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="rounded-[28px] bg-[#061530] p-6 text-white shadow-xl sm:p-10"
      >
        <div className="grid grid-cols-1 items-center gap-7 lg:grid-cols-12 lg:gap-10">
          {/* Left: Real Installation Photo */}
          <div className="lg:col-span-5">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#0B1E40] shadow-lg">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="relative h-full w-full"
                >
                  <Image
                    src={current.image}
                    alt={`${current.standModel} installed at ${current.brand} in ${current.location}`}
                    fill
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-cover"
                  />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Right: Quote Carousel & Outlined Controls */}
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              {/* Top Bar: Eyebrow + 5 Gold Stars */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold tracking-[0.14em] text-[#60A5FA] uppercase">
                  OUR CLIENTS LOVE US
                </span>
                <div
                  aria-label="5 out of 5 stars"
                  className="flex items-center gap-1"
                >
                  {Array.from({ length: 5 }).map((_, starIdx) => (
                    <Star
                      key={starIdx}
                      className="h-4 w-4 fill-amber-400 text-amber-400"
                    />
                  ))}
                </div>
              </div>

              <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
                Real Businesses. Real Results.
              </h2>

              <div className="mt-4 min-h-[126px] sm:min-h-[112px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={current.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <p className="text-sm leading-relaxed text-blue-100/85 sm:text-base">
                      &ldquo;{current.quote}&rdquo;
                    </p>
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <span className="text-sm font-extrabold text-white">
                        {current.brand}
                      </span>
                      <span className="text-white/35">•</span>
                      <span className="text-xs font-semibold text-[#60A5FA]">
                        {current.standModel}
                      </span>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Bottom Controls: Pagination Dots + Circular Outlined Arrow Buttons */}
            <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5">
              <div className="flex items-center gap-2">
                {TESTIMONIALS.map((item, idx) => {
                  const isActive = idx === activeIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-label={`View quote from ${item.brand}`}
                      onClick={() => setActiveIdx(idx)}
                      className={`h-2.5 cursor-pointer rounded-full transition-all ${
                        isActive
                          ? "w-7 bg-[#0066FF]"
                          : "w-2.5 bg-white/25 hover:bg-white/45"
                      }`}
                    />
                  );
                })}
              </div>

              <div className="flex items-center gap-2.5">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  aria-label="Previous client testimonial"
                  onClick={handlePrev}
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/25 text-white transition-colors hover:border-white hover:bg-white hover:text-[#061530]"
                >
                  <ArrowLeft className="h-4 w-4" />
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  aria-label="Next client testimonial"
                  onClick={handleNext}
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/25 text-white transition-colors hover:border-white hover:bg-white hover:text-[#061530]"
                >
                  <ArrowRight className="h-4 w-4" />
                </motion.button>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
