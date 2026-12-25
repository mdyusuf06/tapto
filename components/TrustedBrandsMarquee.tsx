"use client";

import React, { useState } from "react";

interface TrustedBrand {
  name: string;
  logo: string;
}

const TRUSTED_BRANDS: TrustedBrand[] = [
  { name: "Toni & Guy", logo: "/logos/toni-and-guy.png" },
  { name: "BLR Brewing Co", logo: "/logos/blr-brewing-co.png" },
  { name: "Zed The Baker", logo: "/logos/zed-the-baker.png" },
  { name: "KORA.BLR", logo: "/logos/kora-blr.png" },
  { name: "Amadora Ice Cream", logo: "/logos/amadora-ice-cream.png" },
  { name: "Play Salon", logo: "/logos/play-salon.png" },
  { name: "Big Bean Café", logo: "/logos/big-bean-cafe.png" },
  { name: "Eleve Salon", logo: "/logos/eleve-salon.png" },
  { name: "Beankind", logo: "/logos/beankind.png" },
  { name: "Nirantaram", logo: "/logos/nirantaram.png" },
  { name: "Franck Provost Salon", logo: "/logos/franck-provost.png" },
  { name: "Ikoi Tokyo", logo: "/logos/ikoi-tokyo.png" },
  { name: "Cut & Style Salon", logo: "/logos/cut-and-style.png" },
  { name: "Beanlore", logo: "/logos/beanlore.png" },
  { name: "n.chef", logo: "/logos/n-chef.png" },
  { name: "Aahar Café", logo: "/logos/aahar-cafe.png" },
  { name: "Hunaaan Restaurant", logo: "/logos/hunaaan.png" },
  { name: "The Estate Deli", logo: "/logos/the-estate-deli.png" },
  { name: "The Ka-pi Co.", logo: "/logos/the-ka-pi-co.png" },
  { name: "Tokyo Suzuki Ramen", logo: "/logos/tokyo-suzuki-ramen.png" },
  { name: "Piro Kitchens", logo: "/logos/piro-kitchens.png" },
  { name: "Hey Habibi", logo: "/logos/hey-habibi.png" },
  { name: "Adda Café", logo: "/logos/adda-cafe.png" },
  { name: "Friyo", logo: "/logos/friyo.png" },
  { name: "Mandi King", logo: "/logos/mandi-king.png" },
];

function BrandLogoItem({ brand }: { brand: TrustedBrand }) {
  const [hasError, setHasError] = useState(false);

  return (
    <div className="flex shrink-0 items-center justify-center border-r border-slate-200 px-5 sm:px-7">
      {!hasError ? (
        <img
          src={brand.logo}
          alt={brand.name}
          decoding="async"
          onError={() => setHasError(true)}
          className="h-9 w-auto max-w-[140px] rounded-sm object-contain opacity-100 mix-blend-multiply transition-transform duration-300 hover:scale-105 sm:h-11"
        />
      ) : (
        <span className="text-sm font-bold tracking-tight whitespace-nowrap text-[#071324] sm:text-base">
          {brand.name}
        </span>
      )}
    </div>
  );
}

export default function TrustedBrandsMarquee({
  overlappingHero = true,
}: {
  overlappingHero?: boolean;
}) {
  return (
    <section
      aria-label="Trusted Partner Brands"
      className={
        overlappingHero
          ? "relative z-20 mx-auto -mt-5 w-full max-w-6xl px-4 pb-8 sm:-mt-6 sm:pb-10"
          : "relative z-10 mx-auto w-full max-w-[1320px] px-4 pb-8 sm:px-6 lg:px-8"
      }
    >
      <div className="flex items-center overflow-hidden rounded-[24px] border border-white bg-white/95 px-5 py-4 shadow-[0_12px_40px_-12px_rgba(0,102,255,0.10)]">
        {/* Pinned Left Label */}
        <div className="mr-5 shrink-0 border-r border-slate-200 pr-5 text-xs leading-snug font-bold text-[#071324] sm:text-sm">
          Trusted by
          <br />
          200+ Businesses
          <br />
          Across Bangalore
        </div>

        {/* Slow Seamless Full-Color Infinite Brand Logo Marquee (65s) */}
        <div className="marquee-wrapper min-w-0 flex-1 overflow-hidden">
          <div className="animate-tapto-marquee hover:[animation-play-state:paused]">
            {/* Primary Logo Set */}
            <div className="flex items-center">
              {TRUSTED_BRANDS.map((brand) => (
                <BrandLogoItem key={`logo-a-${brand.name}`} brand={brand} />
              ))}
            </div>

            {/* Duplicate Logo Set for Seamless Loop (aria-hidden) */}
            <div aria-hidden="true" className="flex items-center">
              {TRUSTED_BRANDS.map((brand) => (
                <BrandLogoItem key={`logo-b-${brand.name}`} brand={brand} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
