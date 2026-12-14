"use client";

import React, { useEffect, useRef, useState } from "react";

interface AnimatedCounterProps {
  target: number;
  suffix?: string;
  prefix?: string;
  decimals?: number;
  duration?: number;
  triggerOnMount?: boolean;
  className?: string;
}

export default function AnimatedCounter({
  target,
  suffix = "",
  prefix = "",
  decimals = 0,
  duration = 1600,
  triggerOnMount = true,
  className = "",
}: AnimatedCounterProps) {
  const spanRef = useRef<HTMLSpanElement | null>(null);
  const [displayValue, setDisplayValue] = useState<number>(0);

  useEffect(() => {
    let rafId = 0;
    let observer: IntersectionObserver | null = null;
    let started = false;

    const startAnimation = () => {
      if (started) return;
      started = true;

      if (
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
      ) {
        rafId = requestAnimationFrame(() => setDisplayValue(target));
        return;
      }

      const startTime = performance.now();

      const tick = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / duration);
        // easeOutQuart curve
        const eased = 1 - Math.pow(1 - progress, 4);
        setDisplayValue(target * eased);

        if (progress < 1) {
          rafId = requestAnimationFrame(tick);
        } else {
          setDisplayValue(target);
        }
      };

      rafId = requestAnimationFrame(tick);
    };

    if (triggerOnMount || typeof IntersectionObserver === "undefined") {
      startAnimation();
    } else if (spanRef.current) {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            startAnimation();
            observer?.disconnect();
          }
        },
        { threshold: 0.2 }
      );
      observer.observe(spanRef.current);
    }

    return () => {
      cancelAnimationFrame(rafId);
      observer?.disconnect();
    };
  }, [target, duration, triggerOnMount]);

  const formatted =
    decimals > 0
      ? displayValue.toFixed(decimals)
      : Math.round(displayValue).toString();

  return (
    <span
      ref={spanRef}
      className={`tabular-nums inline-block ${className}`.trim()}
    >
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}
