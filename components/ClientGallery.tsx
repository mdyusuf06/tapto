"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  CLIENT_CATEGORIES,
  ClientCategory,
  ClientDeployment,
  DEFAULT_CLIENTS,
} from "@/lib/tapto-data";

const LOCAL_STORAGE_KEY = "tapto_custom_clients_v1";

export default function ClientGallery() {
  const [selectedCategory, setSelectedCategory] =
    useState<ClientCategory>("All");
  const [clients, setClients] = useState<ClientDeployment[]>(DEFAULT_CLIENTS);
  const [slideIndexes, setSlideIndexes] = useState<Record<string, number>>({});

  useEffect(() => {
    let active = true;

    async function loadClients() {
      try {
        const res = await fetch("/api/clients", { cache: "no-store" });
        if (res.ok) {
          const data = (await res.json()) as { clients?: ClientDeployment[] };
          if (active && Array.isArray(data.clients) && data.clients.length > 0) {
            setClients(data.clients);
            return;
          }
        }
      } catch {
        // Fallback to localStorage below
      }

      try {
        const cached = window.localStorage.getItem(LOCAL_STORAGE_KEY);
        if (cached && active) {
          const parsed = JSON.parse(cached) as ClientDeployment[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            setClients(parsed);
          }
        }
      } catch {
        // Keep DEFAULT_CLIENTS
      }
    }

    loadClients();
    return () => {
      active = false;
    };
  }, []);

  const filteredClients = useMemo(() => {
    if (selectedCategory === "All") return clients;
    return clients.filter((c) => c.category === selectedCategory);
  }, [clients, selectedCategory]);

  const stepSlide = (clientId: string, total: number, delta: number) => {
    setSlideIndexes((prev) => {
      const current = prev[clientId] ?? 0;
      const next = (current + delta + total) % total;
      return { ...prev, [clientId]: next };
    });
  };

  return (
    <section
      id="client-wall"
      className="w-full scroll-mt-20 border-t border-[#E2E8F0] bg-[#F4F7FB] py-16"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        {/* Header + Clean Filter Tabs */}
        <div className="mb-10 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs font-semibold tracking-[0.14em] text-[#0066FF] uppercase">
              Client Wall
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#071324] sm:text-4xl">
              Trusted Across Bengaluru
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {CLIENT_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`cursor-pointer rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? "border-[#0066FF] bg-[#0066FF] text-white"
                      : "border-[#E2E8F0] bg-white text-[#071324]/75 hover:border-[#CBD5E1] hover:text-[#071324]"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Clean Unobscured Client Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredClients.map((client) => {
            const photos =
              client.images && client.images.length > 0
                ? client.images
                : [client.image];
            const activeIndex = Math.min(
              slideIndexes[client.id] ?? 0,
              photos.length - 1
            );
            const currentSrc = photos[activeIndex];
            const isDataUrl = currentSrc.startsWith("data:");

            return (
              <article
                key={client.id}
                className="group swiss-card-hover overflow-hidden rounded-3xl p-3.5"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#F8FAFC]">
                  {isDataUrl ? (
                    <img
                      src={currentSrc}
                      alt={client.companyName}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Image
                      src={currentSrc}
                      alt={client.companyName}
                      fill
                      loading="lazy"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover"
                    />
                  )}

                  {/* Minimalist Multi-Image Carousel Controls (only if > 1 photo) */}
                  {photos.length > 1 && (
                    <>
                      <button
                        type="button"
                        aria-label={`Previous ${client.companyName} photo`}
                        onClick={() => stepSlide(client.id, photos.length, -1)}
                        className="absolute top-1/2 left-2.5 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#071324] shadow-md transition-opacity sm:opacity-0 sm:group-hover:opacity-100"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>

                      <button
                        type="button"
                        aria-label={`Next ${client.companyName} photo`}
                        onClick={() => stepSlide(client.id, photos.length, 1)}
                        className="absolute top-1/2 right-2.5 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#071324] shadow-md transition-opacity sm:opacity-0 sm:group-hover:opacity-100"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>

                      <div className="absolute inset-x-0 bottom-2.5 flex justify-center gap-1.5">
                        {photos.map((_, dotIdx) => (
                          <button
                            key={dotIdx}
                            type="button"
                            aria-label={`View photo ${dotIdx + 1}`}
                            onClick={() =>
                              setSlideIndexes((prev) => ({
                                ...prev,
                                [client.id]: dotIdx,
                              }))
                            }
                            className={`h-1.5 cursor-pointer rounded-full transition-all ${
                              dotIdx === activeIndex
                                ? "w-4 bg-white"
                                : "w-1.5 bg-white/55"
                            }`}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </div>

                {/* Metadata cleanly below photo (never obscuring image) */}
                <div className="px-2 pt-4 pb-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-[#0066FF]">
                      {client.category}
                    </span>
                    <span className="text-[11px] font-medium text-[#071324]/55">
                      {client.productGiven}
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-lg font-extrabold tracking-tight text-[#071324]">
                    {client.companyName}
                  </h3>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
