"use client";

import React, { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

export interface ImageLightboxProps {
  src: string | null;
  alt?: string;
  caption?: string;
  subcaption?: string;
  images?: string[];
  activeIndex?: number;
  onIndexChange?: (nextIndex: number) => void;
  onClose: () => void;
}

export default function ImageLightbox({
  src,
  alt,
  caption,
  subcaption,
  images,
  activeIndex = 0,
  onIndexChange,
  onClose,
}: ImageLightboxProps) {
  const isOpen = Boolean(src);
  const photoList = images && images.length > 0 ? images : src ? [src] : [];
  const safeIndex =
    photoList.length > 0
      ? Math.max(0, Math.min(activeIndex, photoList.length - 1))
      : 0;
  const currentSrc = photoList[safeIndex] ?? src;
  const hasMultiple = photoList.length > 1 && Boolean(onIndexChange);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (hasMultiple && onIndexChange) {
        if (e.key === "ArrowLeft") {
          onIndexChange((safeIndex - 1 + photoList.length) % photoList.length);
        } else if (e.key === "ArrowRight") {
          onIndexChange((safeIndex + 1) % photoList.length);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, hasMultiple, onClose, onIndexChange, photoList.length, safeIndex]);

  return (
    <AnimatePresence>
      {isOpen && currentSrc && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={caption || alt || "Image preview"}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#071324]/90 p-4 backdrop-blur-sm"
        >
          {/* Top-Right Close Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            aria-label="Close image preview"
            className="fixed top-4 right-4 z-[110] flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25 sm:top-6 sm:right-6"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Centered Enlarged Image + Caption */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-w-[92vw] flex-col items-center justify-center"
          >
            <div className="relative flex items-center justify-center">
              <img
                src={currentSrc}
                alt={alt || caption || "Tapto enlarged preview"}
                className="h-auto max-h-[85dvh] w-auto max-w-[92vw] rounded-2xl object-contain shadow-2xl"
              />

              {hasMultiple && onIndexChange && (
                <>
                  <button
                    type="button"
                    aria-label="Previous image"
                    onClick={() =>
                      onIndexChange(
                        (safeIndex - 1 + photoList.length) % photoList.length
                      )
                    }
                    className="absolute top-1/2 left-2 flex min-h-[44px] min-w-[44px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-sm transition-colors hover:bg-white/30 sm:left-3"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next image"
                    onClick={() =>
                      onIndexChange((safeIndex + 1) % photoList.length)
                    }
                    className="absolute top-1/2 right-2 flex min-h-[44px] min-w-[44px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-sm transition-colors hover:bg-white/30 sm:right-3"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            {(caption || subcaption) && (
              <div className="mt-3 inline-flex max-w-[90vw] flex-wrap items-center justify-center gap-x-2.5 gap-y-1 rounded-full bg-white/15 px-4 py-1.5 text-center text-xs font-semibold text-white backdrop-blur-sm sm:text-sm">
                {caption && <span>{caption}</span>}
                {caption && subcaption && (
                  <span className="text-white/50">•</span>
                )}
                {subcaption && (
                  <span className="font-medium text-white/85">
                    {subcaption}
                  </span>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
