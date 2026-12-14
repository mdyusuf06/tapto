"use client";

import React from "react";
import Image from "next/image";
import { ArrowRight, Star } from "lucide-react";
import { FLAGSHIP_STANDS, StandModeId } from "@/lib/tapto-data";

interface FlagshipSectionProps {
  onSelectStandForOrder: (standOrderValue: string, modeId: StandModeId) => void;
}

export default function FlagshipSection({
  onSelectStandForOrder,
}: FlagshipSectionProps) {
  return (
    <section
      id="stands"
      className="mx-auto w-full max-w-[1320px] scroll-mt-20 px-4 py-14 sm:px-6 lg:px-8"
    >
      {/* Editorial Section Header */}
      <div className="mb-10 flex flex-col justify-between gap-4 border-b border-[#E2E8F0] pb-6 md:flex-row md:items-end">
        <div>
          <p className="font-mono text-xs font-semibold tracking-[0.14em] text-[#0066FF] uppercase">
            Core Flagship Hardware
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#071324] sm:text-4xl">
            Three Countertop Essentials
          </h2>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-[#071324]/70">
          Precision 6&quot; × 4&quot; L-bend cast acrylic stands available for single-unit or multi-branch orders. Ready to tap out of the box.
        </p>
      </div>

      {/* Symmetrical 3-Column White Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {FLAGSHIP_STANDS.map((stand) => {
          const isNew = stand.badgeVariant === "newly-launched";
          return (
            <article
              key={stand.id}
              className="group swiss-card-hover flex flex-col justify-between rounded-3xl p-6"
            >
              <div>
                {/* Apple-Style 3D L-Bend Cutout Stage */}
                <div className="relative flex aspect-square w-full items-center justify-center rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-6">
                  <Image
                    src={stand.cardImage}
                    alt={stand.name}
                    width={540}
                    height={540}
                    loading="lazy"
                    className="h-full w-full object-contain drop-shadow-[0_18px_28px_rgba(7,19,36,0.10)] transition-transform duration-300 group-hover:scale-105"
                  />
                  {stand.badge && (
                    <span
                      className={`absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[10px] font-bold tracking-wider uppercase ${
                        isNew
                          ? "bg-[#0066FF] text-white shadow-sm"
                          : "border border-amber-400/40 bg-amber-500/15 text-amber-800"
                      }`}
                    >
                      {isNew ? (
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
                      ) : (
                        <Star className="h-3 w-3 fill-amber-500 text-amber-600" />
                      )}
                      <span>{stand.badge}</span>
                    </span>
                  )}
                </div>

                <p className="mt-5 font-mono text-[11px] font-semibold text-[#0066FF]">
                  {stand.dimensions}
                </p>
                <h3 className="mt-1.5 text-xl font-extrabold tracking-tight text-[#071324]">
                  {stand.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#071324]/70">
                  {stand.description}
                </p>
              </div>

              <div className="mt-6 border-t border-[#E2E8F0] pt-4">
                <button
                  type="button"
                  onClick={() =>
                    onSelectStandForOrder(stand.orderValue, stand.id)
                  }
                  className="swiss-btn-primary inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold"
                >
                  <span>Order This Stand</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
