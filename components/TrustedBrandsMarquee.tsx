"use client";

import React from "react";

const TRUSTED_BRANDS = [
  "Offbeat Café",
  "Manah Café",
  "Beanlore",
  "Saiko Sushi House",
  "Ikoi Tokyo",
  "The Ka-pi Co.",
  "Avocadoes & Brownies",
  "Taste of Kyoto",
  "House of Koobideh",
  "Maraheb",
  "Al Bain",
  "Kimchi & Co",
  "Espressoulster Coffee",
  "Big Bean Café",
  "Hunaaan Restaurant",
  "The Estate Deli",
  "Friyo",
  "Aahar Café",
  "Salt Mango Tree",
  "Frank Provost Salon",
  "El Ray Salon & Spa",
  "Goodmood Ice Cream",
  "Kora.Blr",
  "n.chef",
  "Amadora Ice Cream",
  "Hey Habibi",
  "Zed The Baker",
  "Eleve Salon",
  "Beankind",
  "Sarvesh",
  "Wok & Roll - Asian Kitchen",
  "Bubble Island",
  "Lapis & Oak Spa",
  "Tokyo Suzuki Ramen",
  "The Payanaa Café",
  "Cut & Style Salon",
  "BLR Brewing Co",
  "Nirantham",
  "Aubree",
  "Piro Kitchens",
  "Nirantaram",
  "Alore",
  "Mandi King",
  "Nikaa Briyani",
  "Kura",
  "Lune House, Pune",
  "Sitara Dakshin",
  "Smoky Docky",
  "Pizzaa Chef",
  "Play Salon",
  "Toni & Guy",
  "Adda Café",
] as const;

const BRAND_TYPOGRAPHY_VARIANTS = [
  "font-extrabold uppercase tracking-[0.06em] text-[#071324]",
  "font-serif italic font-semibold tracking-normal text-[#071324]/90",
  "font-mono font-bold uppercase tracking-[0.12em] text-[#071324]/85",
  "font-bold tracking-tight text-[#071324]",
] as const;

export default function TrustedBrandsMarquee() {
  return (
    <section
      aria-label="Trusted Partner Brands"
      className="mx-auto w-full max-w-[1320px] px-4 pb-10 sm:px-6 sm:pb-14 lg:px-8"
    >
      <div className="flex items-center overflow-hidden rounded-2xl border border-slate-200/70 bg-white px-4 py-4 shadow-[0_8px_30px_rgba(7,19,36,0.04)] sm:px-6 sm:py-5">
        {/* Pinned Left Label */}
        <div className="mr-4 shrink-0 border-r border-slate-200 pr-4 text-xs leading-tight font-bold text-[#071324] sm:mr-5 sm:pr-5 sm:text-sm">
          Trusted by
          <br />
          Premium Brands
        </div>

        {/* Continuous Seamless CSS Infinite Marquee */}
        <div className="marquee-wrapper min-w-0 flex-1 overflow-hidden">
          <div className="animate-tapto-marquee">
            {/* Primary Set */}
            <div className="flex items-center">
              {TRUSTED_BRANDS.map((brand, idx) => (
                <span
                  key={`brand-a-${brand}`}
                  className={`inline-flex shrink-0 items-center border-r border-slate-200 px-5 text-sm whitespace-nowrap sm:px-6 sm:text-base ${
                    BRAND_TYPOGRAPHY_VARIANTS[
                      idx % BRAND_TYPOGRAPHY_VARIANTS.length
                    ]
                  }`}
                >
                  {brand}
                </span>
              ))}
            </div>

            {/* Duplicate Set for Seamless Loop (aria-hidden) */}
            <div aria-hidden="true" className="flex items-center">
              {TRUSTED_BRANDS.map((brand, idx) => (
                <span
                  key={`brand-b-${brand}`}
                  className={`inline-flex shrink-0 items-center border-r border-slate-200 px-5 text-sm whitespace-nowrap sm:px-6 sm:text-base ${
                    BRAND_TYPOGRAPHY_VARIANTS[
                      idx % BRAND_TYPOGRAPHY_VARIANTS.length
                    ]
                  }`}
                >
                  {brand}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
