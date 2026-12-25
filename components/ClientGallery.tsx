"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import TrustedBrandsMarquee from "@/components/TrustedBrandsMarquee";
import {
  CLIENT_CATEGORIES,
  ClientCategory,
  ClientDeployment,
  DEFAULT_CLIENTS,
} from "@/lib/tapto-data";

export default function ClientGallery() {
  const [selectedCategory, setSelectedCategory] =
    useState<ClientCategory>("All");
  const [clients, setClients] = useState<ClientDeployment[]>(DEFAULT_CLIENTS);
  const [slideIndexes, setSlideIndexes] = useState<Record<string, number>>({});
  const [lightboxClient, setLightboxClient] =
    useState<ClientDeployment | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadClients() {
      try {
        const res = await fetch("/api/clients", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { clients?: ClientDeployment[] };
        if (active && Array.isArray(data.clients) && data.clients.length > 0) {
          setClients(data.clients);
        }
      } catch {
        // Keep DEFAULT_CLIENTS on network error
      }
    }

    loadClients();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxClient(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filteredClients = useMemo(() => {
    if (selectedCategory === "All") return clients;
    return clients.filter((c) => c.category === selectedCategory);
  }, [clients, selectedCategory]);

  const stepSlide = (
    e: React.MouseEvent,
    clientId: string,
    total: number,
    delta: number
  ) => {
    e.stopPropagation();
    setSlideIndexes((prev) => {
      const current = prev[clientId] ?? 0;
      const next = (current + delta + total) % total;
      return { ...prev, [clientId]: next };
    });
  };

  const openLightbox = (client: ClientDeployment, initialIdx: number) => {
    setLightboxClient(client);
    setLightboxIndex(initialIdx);
  };

  const lightboxPhotos = useMemo(() => {
    if (!lightboxClient) return [];
    return lightboxClient.images && lightboxClient.images.length > 0
      ? lightboxClient.images
      : [lightboxClient.image];
  }, [lightboxClient]);

  return (
    <section
      id="client-wall"
      className="w-full scroll-mt-20 py-12 sm:py-16"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        {/* Centered Header */}
        <motion.div
          initial={{ y: 12 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="mb-8 text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-white bg-white/95 px-4 py-1.5 font-mono text-[11px] font-bold tracking-[0.14em] text-[#0066FF] uppercase shadow-xs">
            CLIENT WALL • BENGALURU &amp; INDIA
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#071324] sm:text-5xl">
            Trusted Across Bengaluru &amp; India
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-600 sm:text-base">
            Real Tapto NFC &amp; QR stands installed across cafes, salons, restaurants, and retail counters.
          </p>
        </motion.div>
      </div>

      {/* Full-Color Trusted Brands Marquee Floating Underneath Header */}
      <TrustedBrandsMarquee overlappingHero={false} />

      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        {/* Horizontally Scrollable Category Filter Pills */}
        <div className="no-scrollbar -mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:mb-8 md:flex-wrap md:justify-center md:overflow-visible md:px-0">
          {CLIENT_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <motion.button
                key={category}
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => setSelectedCategory(category)}
                className={`relative min-h-[48px] shrink-0 cursor-pointer rounded-full border px-5 py-2.5 text-xs font-semibold transition-colors sm:text-sm ${
                  active
                    ? "border-transparent text-white"
                    : "border-white bg-white/95 text-[#071324]/80 shadow-xs hover:text-[#0066FF]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="clientFilterActivePill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#0066FF] shadow-md shadow-[#0066FF]/20"
                  />
                )}
                <span className="relative z-10">{category}</span>
              </motion.button>
            );
          })}
        </div>

        {/* Sleek 2-Column Mobile App Grid -> 3/4 Col Desktop */}
        <div className="grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
          {filteredClients.map((client, idx) => {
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
            const descriptiveAlt = `Tapto ${client.productGiven} installed at ${client.companyName} Bengaluru`;

            return (
              <motion.article
                key={client.id}
                initial={{ y: 12 }}
                whileInView={{ y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{
                  duration: 0.35,
                  delay: Math.min((idx % 4) * 0.05, 0.2),
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileTap={{ scale: 0.985 }}
                onClick={() => openLightbox(client, activeIndex)}
                className="group swiss-card-hover cursor-pointer overflow-hidden rounded-[24px] p-2.5 hover:-translate-y-1 sm:p-3.5"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#F8FAFC] sm:rounded-2xl">
                  {isDataUrl ? (
                    <img
                      src={currentSrc}
                      alt={descriptiveAlt}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <Image
                      src={currentSrc}
                      alt={descriptiveAlt}
                      fill
                      sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  )}

                  {/* Minimalist Multi-Image Carousel Controls (only if > 1 photo) */}
                  {photos.length > 1 && (
                    <>
                      <button
                        type="button"
                        aria-label={`Previous ${client.companyName} photo`}
                        onClick={(e) =>
                          stepSlide(e, client.id, photos.length, -1)
                        }
                        className="absolute top-1/2 left-1.5 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#071324] shadow-md transition-opacity sm:left-2.5 sm:h-8 sm:w-8 sm:opacity-0 sm:group-hover:opacity-100"
                      >
                        <ChevronLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      </button>

                      <button
                        type="button"
                        aria-label={`Next ${client.companyName} photo`}
                        onClick={(e) =>
                          stepSlide(e, client.id, photos.length, 1)
                        }
                        className="absolute top-1/2 right-1.5 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#071324] shadow-md transition-opacity sm:right-2.5 sm:h-8 sm:w-8 sm:opacity-0 sm:group-hover:opacity-100"
                      >
                        <ChevronRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      </button>

                      <div className="absolute inset-x-0 bottom-1.5 flex justify-center gap-1 sm:bottom-2.5 sm:gap-1.5">
                        {photos.map((_, dotIdx) => (
                          <span
                            key={dotIdx}
                            className={`h-1.5 rounded-full transition-all ${
                              dotIdx === activeIndex
                                ? "w-3.5 bg-white sm:w-4"
                                : "w-1.5 bg-white/55"
                            }`}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </div>

                {/* Compact Mobile Card Typography Below Photo (2-line wrap) */}
                <div className="px-1 pt-2.5 pb-1 sm:px-2 sm:pt-3.5 sm:pb-1.5">
                  <p className="truncate font-mono text-[10px] font-semibold text-[#0066FF] sm:text-xs">
                    {client.category}
                  </p>
                  <h2 className="mt-0.5 line-clamp-2 text-[13px] leading-tight font-bold text-[#071324] sm:mt-1 sm:text-lg sm:leading-snug">
                    {client.companyName}
                  </h2>
                  <p className="mt-0.5 truncate text-[11px] font-medium text-slate-500 sm:text-xs">
                    {client.productGiven}
                  </p>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* Clean Mobile-Friendly Lightbox Modal */}
      <AnimatePresence>
        {lightboxClient && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setLightboxClient(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#071324]/75 p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-xl overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white p-3.5 shadow-2xl sm:p-5"
            >
              <button
                type="button"
                aria-label="Close photo"
                onClick={() => setLightboxClient(null)}
                className="absolute top-5 right-5 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white text-[#071324] shadow-md hover:bg-[#F8FAFC]"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#F8FAFC]">
                <img
                  src={lightboxPhotos[lightboxIndex] || lightboxClient.image}
                  alt={`Tapto ${lightboxClient.productGiven} installed at ${lightboxClient.companyName} Bengaluru`}
                  className="h-full w-full object-cover"
                />

                {lightboxPhotos.length > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label="Previous photo"
                      onClick={() =>
                        setLightboxIndex(
                          (i) =>
                            (i - 1 + lightboxPhotos.length) %
                            lightboxPhotos.length
                        )
                      }
                      className="absolute top-1/2 left-3 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/95 text-[#071324] shadow-md"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next photo"
                      onClick={() =>
                        setLightboxIndex(
                          (i) => (i + 1) % lightboxPhotos.length
                        )
                      }
                      className="absolute top-1/2 right-3 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/95 text-[#071324] shadow-md"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </>
                )}
              </div>

              <div className="px-2 pt-4 pb-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[#0066FF]">
                    {lightboxClient.category}
                  </span>
                  <span className="rounded-full bg-[#F4F7FB] px-3 py-1 text-xs font-semibold text-[#071324]/75">
                    {lightboxClient.productGiven}
                  </span>
                </div>
                <h3 className="mt-1.5 text-xl font-extrabold text-[#071324]">
                  {lightboxClient.companyName}
                </h3>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
