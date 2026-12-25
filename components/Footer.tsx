"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Mail } from "lucide-react";

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

export default function Footer() {
  const [logoSrc, setLogoSrc] = useState("/assets/tapto-logo.png");

  return (
    <footer className="w-full border-t border-white bg-white/80 pt-8 pb-24 shadow-[0_-8px_30px_-12px_rgba(0,102,255,0.06)] md:pb-8">
      <div className="mx-auto flex max-w-[1320px] flex-col flex-wrap items-start justify-between gap-5 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-8">
        {/* Seamless Transparent Tapto Logo */}
        <Link href="/" className="inline-flex shrink-0 items-center">
          <img
            src={logoSrc}
            alt="Tapto Contactless — Smart NFC and QR Hardware Bengaluru"
            onError={() => {
              if (logoSrc !== "/assets/tapto-logo.jpg") {
                setLogoSrc("/assets/tapto-logo.jpg");
              }
            }}
            className="h-8 w-auto object-contain brightness-[1.04] contrast-[1.08] mix-blend-multiply"
          />
        </Link>

        {/* Vertical Divider + Brand & Email */}
        <div className="flex flex-wrap items-center gap-3 lg:border-l lg:border-slate-200 lg:pl-6">
          <span className="text-xs font-bold text-[#071324] sm:text-sm">
            Tapto NFC Solutions
          </span>
          <span className="text-slate-300">•</span>
          <a
            href="mailto:taptonfcsolutions@gmail.com"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#071324]/80 transition-colors hover:text-[#0066FF] sm:text-sm"
          >
            <Mail className="h-4 w-4 text-[#0066FF]" />
            <span>taptonfcsolutions@gmail.com</span>
          </a>
        </div>

        {/* Vertical Divider + Follow Us + Instagram */}
        <div className="flex items-center gap-3 lg:border-l lg:border-slate-200 lg:pl-6">
          <span className="text-xs font-semibold text-[#071324]/70 sm:text-sm">
            Follow Us
          </span>
          <a
            href="https://www.instagram.com/tapto.co.in?knvt=NjNyOXViMnVrdGpr"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Tapto on Instagram"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-[#F8FAFC] text-[#071324] transition-colors hover:border-[#0066FF]/40 hover:text-[#0066FF]"
          >
            <InstagramIcon className="h-4 w-4" />
          </a>
        </div>

        {/* Vertical Divider + Explore Copy + Circular Blue Arrow Button */}
        <div className="flex w-full items-center justify-between gap-4 lg:w-auto lg:border-l lg:border-slate-200 lg:pl-6">
          <p className="text-xs font-medium text-[#071324]/75 sm:text-sm">
            Explore our stands, real client installs, or build your custom order.
          </p>
          <Link
            href="/stands"
            aria-label="Explore Tapto stands"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0066FF] text-white shadow-sm transition-all hover:scale-105 hover:bg-[#0052CC] active:scale-95"
          >
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </footer>
  );
}
