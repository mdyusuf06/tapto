"use client";

import React, { useEffect, useState } from "react";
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
    id: "blr-brewing-co",
    brand: "BLR Brewing Co",
    location: "Bengaluru",
    standModel: "All 7 Outlets · Tapto Duo Custom Branded Stands",
    quote:
      "Peak weekend rush leaves zero time to spell out review links. Tapto stands across all 7 of our outlets handle hundreds of taps effortlessly with zero charging or maintenance.",
    image:
      "https://hdyzoytmnbjlmxodjhoi.supabase.co/storage/v1/object/public/client-stands/blr-brewing-co-1798207899223-1.jpg",
  },
  {
    id: "big-bean-cafe",
    brand: "Big Bean Café",
    location: "Bengaluru",
    standModel: "All 7 Outlets · Tapto Duo & Google Review Stands",
    quote:
      "Customers used to forget leaving a review once they walked out. With Tapto sitting right on the counter across all 7 outlets, guests tap once and drop a review in seconds without downloading any app.",
    image:
      "https://hdyzoytmnbjlmxodjhoi.supabase.co/storage/v1/object/public/client-stands/big-bean-cafe-1798207412989-1.jpg",
  },
  {
    id: "zed-the-baker",
    brand: "Zed The Baker",
    location: "Bengaluru",
    standModel: "4 Outlets · Tapto Duo Custom Gold Stands",
    quote:
      "Our custom stands blend right into the bakery counter aesthetic. Rolled out across 4 outlets, they make it effortless for guests to review us on Google and follow our Instagram.",
    image: "/assets/clients/client-3.jpeg",
  },
  {
    id: "beanlore",
    brand: "Beanlore",
    location: "Bengaluru",
    standModel: "Tapto's Google Review & Duo Stands",
    quote:
      "Super clean countertop footprint that looks great beside our coffee bar and turns happy walk-ins into instant 5-star Google reviews.",
    image: "/assets/clients/client-6.jpeg",
  },
  {
    id: "toni-and-guy",
    brand: "Toni & Guy Essensuals Jayanagar",
    location: "Jayanagar, Bengaluru",
    standModel: "Tapto Duo (Google Review + Instagram)",
    quote:
      "Having a sleek Tapto Duo stand right at the checkout desk makes it effortless for clients to leave a 5-star Google review and follow our salon updates before they walk out.",
    image: "/assets/clients/client-2.jpeg",
  },
  {
    id: "play-salon",
    brand: "Play Salon Indiranagar",
    location: "Indiranagar, Bengaluru",
    standModel: "Tapto Custom + Tapto Duo Stands",
    quote:
      "Our custom-branded Tapto stands match the luxury vibe of our salon desk and turn every happy appointment into instant reviews and Instagram followers.",
    image: "/assets/clients/client-1.jpeg",
  },
  {
    id: "cut-style-salon",
    brand: "Cut&Style Salon",
    location: "Bengaluru",
    standModel: "Tapto Duo (Google Review + Instagram)",
    quote:
      "No awkward asking for reviews anymore—our guests just tap their phone after a haircut and leave feedback in seconds.",
    image:
      "https://hdyzoytmnbjlmxodjhoi.supabase.co/storage/v1/object/public/client-stands/cut-style-salon-1798207949778-1.jpg",
  },
  {
    id: "pizzaa-chef",
    brand: "Pizzaa Chef",
    location: "Bengaluru",
    standModel: "Tapto Duo (Google Review + Instagram)",
    quote:
      "During busy dinner hours, customers love how fast the tap-to-review stand is. Super clean, zero maintenance, and looks sharp on the counter.",
    image:
      "https://hdyzoytmnbjlmxodjhoi.supabase.co/storage/v1/object/public/client-stands/pizzaa-chef-1798208320235-1.jpg",
  },
];

export default function TestimonialCarousel({
  className = "mx-auto w-full max-w-[1320px] px-4 py-8 sm:px-6 sm:py-12 lg:px-8",
}: {
  className?: string;
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const current = TESTIMONIALS[activeIdx];

  useEffect(() => {
    if (isHovered) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % TESTIMONIALS.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [isHovered]);

  const handlePrev = () => {
    setActiveIdx((prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);
  };

  const handleNext = () => {
    setActiveIdx((prev) => (prev + 1) % TESTIMONIALS.length);
  };

  return (
    <section
      aria-label="Client Testimonials"
      className={className}
    >
      <motion.div
        initial={{ y: 12 }}
        whileInView={{ y: 0 }}
        viewport={{ once: true, amount: "some" }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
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
            <div className="mt-6 flex items-center justify-between gap-3 border-t border-white/10 pt-5">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                {TESTIMONIALS.map((item, idx) => {
                  const isActive = idx === activeIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-label={`View quote from ${item.brand}`}
                      onClick={() => setActiveIdx(idx)}
                      className={`h-2 cursor-pointer rounded-full transition-all sm:h-2.5 ${
                        isActive
                          ? "w-6 bg-[#0066FF] sm:w-7"
                          : "w-2 bg-white/25 hover:bg-white/45 sm:w-2.5"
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
                  className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-white/25 text-white transition-colors hover:border-white hover:bg-white hover:text-[#061530]"
                >
                  <ArrowLeft className="h-4 w-4" />
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  aria-label="Next client testimonial"
                  onClick={handleNext}
                  className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-white/25 text-white transition-colors hover:border-white hover:bg-white hover:text-[#061530]"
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
