"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check, Crop, RotateCw, RotateCcw, X, ZoomIn } from "lucide-react";

export interface CropResult {
  dataUrl: string;
  width: number;
  height: number;
  kb: number;
}

type AspectId = "4:3" | "1:1" | "3:4" | "16:9" | "original";

const ASPECT_OPTIONS: { id: AspectId; label: string; ratio?: number }[] = [
  { id: "4:3", label: "4:3 Card", ratio: 4 / 3 },
  { id: "1:1", label: "1:1 Square", ratio: 1 },
  { id: "3:4", label: "3:4 Portrait", ratio: 3 / 4 },
  { id: "16:9", label: "16:9 Wide", ratio: 16 / 9 },
  { id: "original", label: "Original" },
];

interface ImageCropModalProps {
  src: string;
  title?: string;
  onCancel: () => void;
  onComplete: (result: CropResult) => void;
}

export default function ImageCropModal({
  src,
  title = "Crop & Optimize Photo",
  onCancel,
  onComplete,
}: ImageCropModalProps) {
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [aspectId, setAspectId] = useState<AspectId>("4:3");
  const [rotation, setRotation] = useState<number>(0); // 0, 90, 180, 270
  const [zoom, setZoom] = useState<number>(1);
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isApplying, setIsApplying] = useState(false);

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragStartRef = useRef<{
    pointerX: number;
    pointerY: number;
    origX: number;
    origY: number;
  } | null>(null);

  useEffect(() => {
    let active = true;
    const el = new window.Image();
    el.crossOrigin = "anonymous";
    el.onload = () => {
      if (active) {
        setImgEl(el);
        setErrorMsg(null);
      }
    };
    el.onerror = () => {
      if (active) {
        setErrorMsg("Unable to load image for cropping.");
      }
    };
    el.src = src;
    return () => {
      active = false;
    };
  }, [src]);

  const rotatedSize = useMemo(() => {
    if (!imgEl) return { w: 1200, h: 900 };
    const isSwapped = rotation % 180 !== 0;
    return {
      w: isSwapped ? imgEl.naturalHeight : imgEl.naturalWidth,
      h: isSwapped ? imgEl.naturalWidth : imgEl.naturalHeight,
    };
  }, [imgEl, rotation]);

  const activeRatio = useMemo(() => {
    if (aspectId === "original") {
      return rotatedSize.w / rotatedSize.h;
    }
    return ASPECT_OPTIONS.find((a) => a.id === aspectId)?.ratio ?? 4 / 3;
  }, [aspectId, rotatedSize]);

  // Preview viewport pixel dimensions inside modal (fits cleanly on mobile & desktop)
  const viewport = useMemo(() => {
    const maxW = 460;
    const maxH = 340;
    let w = maxW;
    let h = w / activeRatio;
    if (h > maxH) {
      h = maxH;
      w = h * activeRatio;
    }
    return { w: Math.round(w), h: Math.round(h) };
  }, [activeRatio]);

  const clampOffset = (
    rawX: number,
    rawY: number,
    currentZoom: number
  ): { x: number; y: number } => {
    const baseScale = Math.max(
      viewport.w / rotatedSize.w,
      viewport.h / rotatedSize.h
    );
    const drawW = rotatedSize.w * baseScale * currentZoom;
    const drawH = rotatedSize.h * baseScale * currentZoom;
    const maxShiftX = Math.max(0, (drawW - viewport.w) / 2);
    const maxShiftY = Math.max(0, (drawH - viewport.h) / 2);
    return {
      x: Math.max(-maxShiftX, Math.min(maxShiftX, rawX)),
      y: Math.max(-maxShiftY, Math.min(maxShiftY, rawY)),
    };
  };

  // Render live WYSIWYG crop preview onto preview canvas
  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas || !imgEl) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(viewport.w * dpr);
    canvas.height = Math.round(viewport.h * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, viewport.w, viewport.h);

    const baseScale = Math.max(
      viewport.w / rotatedSize.w,
      viewport.h / rotatedSize.h
    );
    const scale = baseScale * zoom;
    const clamped = clampOffset(offset.x, offset.y, zoom);

    ctx.translate(viewport.w / 2 + clamped.x, viewport.h / 2 + clamped.y);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.scale(scale, scale);
    ctx.drawImage(
      imgEl,
      -imgEl.naturalWidth / 2,
      -imgEl.naturalHeight / 2
    );
    ctx.restore();
  });

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      origX: offset.x,
      origY: offset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.pointerX;
    const dy = e.clientY - dragStartRef.current.pointerY;
    setOffset(
      clampOffset(
        dragStartRef.current.origX + dx,
        dragStartRef.current.origY + dy,
        zoom
      )
    );
  };

  const handlePointerUp = () => {
    dragStartRef.current = null;
  };

  const handleZoomChange = (nextZoom: number) => {
    setZoom(nextZoom);
    setOffset((prev) => clampOffset(prev.x, prev.y, nextZoom));
  };

  const handleRotate = () => {
    setRotation((r) => (r + 90) % 360);
    setOffset({ x: 0, y: 0 });
  };

  const handleReset = () => {
    setZoom(1);
    setRotation(0);
    setOffset({ x: 0, y: 0 });
  };

  const handleApply = () => {
    if (!imgEl) return;
    setIsApplying(true);

    try {
      const baseScale = Math.max(
        viewport.w / rotatedSize.w,
        viewport.h / rotatedSize.h
      );
      // Native pixel crop dimensions (bounded to max 1200px on longest side for fast web performance)
      const naturalCropW = viewport.w / (baseScale * zoom);
      const naturalCropH = viewport.h / (baseScale * zoom);
      const maxDim = 1200;
      const outScale = Math.min(
        1,
        maxDim / Math.max(naturalCropW, naturalCropH)
      );
      const outW = Math.max(100, Math.round(naturalCropW * outScale));
      const outH = Math.max(100, Math.round(naturalCropH * outScale));

      const outCanvas = document.createElement("canvas");
      outCanvas.width = outW;
      outCanvas.height = outH;
      const ctx = outCanvas.getContext("2d");
      if (!ctx) throw new Error("Canvas context unavailable");

      const clamped = clampOffset(offset.x, offset.y, zoom);
      const normOffsetX = clamped.x / viewport.w;
      const normOffsetY = clamped.y / viewport.h;
      const finalScale = (outW / viewport.w) * baseScale * zoom;

      ctx.translate(
        outW / 2 + normOffsetX * outW,
        outH / 2 + normOffsetY * outH
      );
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.scale(finalScale, finalScale);
      ctx.drawImage(
        imgEl,
        -imgEl.naturalWidth / 2,
        -imgEl.naturalHeight / 2
      );

      let dataUrl = outCanvas.toDataURL("image/webp", 0.85);
      if (!dataUrl.startsWith("data:image/webp")) {
        dataUrl = outCanvas.toDataURL("image/jpeg", 0.86);
      }
      const kb = Math.round((dataUrl.length * 3) / 4 / 1024);
      onComplete({ dataUrl, width: outW, height: outH, kb });
    } catch {
      setErrorMsg("Failed to export cropped image.");
    } finally {
      setIsApplying(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#071324]/70 p-4"
      onClick={onCancel}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-2xl sm:p-6"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EEF4FC] text-[#0066FF]">
              <Crop className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-base font-extrabold text-[#071324]">
                {title}
              </h3>
              <p className="text-[11px] text-[#071324]/60">
                Drag photo to position • Zoom &amp; choose aspect ratio
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="Close cropper"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#E2E8F0] text-[#071324]/70 hover:text-[#071324]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Aspect Ratio Pills */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5">
          {ASPECT_OPTIONS.map((opt) => {
            const active = aspectId === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setAspectId(opt.id);
                  setOffset({ x: 0, y: 0 });
                }}
                className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "border-[#0066FF] bg-[#0066FF] text-white"
                    : "border-[#E2E8F0] bg-[#F8FAFC] text-[#071324]/75 hover:border-[#CBD5E1]"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Interactive Crop Stage */}
        <div className="mt-4 flex items-center justify-center rounded-2xl border border-[#E2E8F0] bg-[#0F172A] p-3">
          {errorMsg ? (
            <p className="py-12 text-xs font-semibold text-red-300">
              {errorMsg}
            </p>
          ) : (
            <div
              className="relative overflow-hidden rounded-xl ring-2 ring-white/80"
              style={{ width: viewport.w, height: viewport.h }}
            >
              <canvas
                ref={previewCanvasRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                style={{
                  width: viewport.w,
                  height: viewport.h,
                  touchAction: "none",
                }}
                className="block cursor-grab active:cursor-grabbing"
              />
              {/* Rule-of-thirds overlay */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3"
              >
                {Array.from({ length: 9 }).map((_, idx) => (
                  <div key={idx} className="border border-white/15" />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Zoom + Rotate Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-1 items-center gap-2.5">
            <ZoomIn className="h-4 w-4 shrink-0 text-[#0066FF]" />
            <input
              type="range"
              min={1}
              max={3}
              step={0.05}
              value={zoom}
              onChange={(e) => handleZoomChange(Number(e.target.value))}
              aria-label="Zoom"
              className="w-full accent-[#0066FF]"
            />
            <span className="w-11 font-mono text-xs font-semibold text-[#071324]/70">
              {zoom.toFixed(1)}×
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRotate}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#071324] hover:border-[#CBD5E1]"
            >
              <RotateCw className="h-3.5 w-3.5" />
              <span>Rotate</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#071324]/75 hover:border-[#CBD5E1]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-5 flex items-center justify-end gap-2.5 border-t border-[#E2E8F0] pt-4">
          <button
            type="button"
            onClick={onCancel}
            className="swiss-btn-secondary cursor-pointer rounded-full px-5 py-2.5 text-xs font-semibold"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!imgEl || isApplying}
            onClick={handleApply}
            className="swiss-btn-primary inline-flex cursor-pointer items-center gap-1.5 rounded-full px-6 py-2.5 text-xs font-semibold disabled:opacity-50"
          >
            <Check className="h-3.5 w-3.5" />
            <span>{isApplying ? "Cropping..." : "Apply Crop"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
