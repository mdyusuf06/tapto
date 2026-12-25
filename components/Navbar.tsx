"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, X } from "lucide-react";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Our Stands", href: "/stands" },
  { label: "Custom Orders", href: "/custom" },
  { label: "Clients", href: "/clients" },
  { label: "About Us", href: "/about" },
  { label: "FAQs", href: "/faq" },
  { label: "Contact Us", href: "/contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoSrc, setLogoSrc] = useState("/assets/tapto-logo.png");

  const isLinkActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname?.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-2.5 z-50 px-3 sm:top-3 sm:px-6">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between rounded-full border border-white bg-white/90 px-3 shadow-[0_8px_30px_rgba(0,102,255,0.06)] backdrop-blur-md sm:h-16 sm:px-6">
        {/* Left: Seamless Transparent Tapto Logo */}
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="flex shrink-0 items-center"
        >
          <img
            src={logoSrc}
            alt="Tapto — Smart NFC and QR Counter Stands Bengaluru"
            onError={() => {
              if (logoSrc !== "/assets/tapto-logo.jpg") {
                setLogoSrc("/assets/tapto-logo.jpg");
              }
            }}
            className="h-7 w-auto object-contain brightness-[1.04] contrast-[1.08] mix-blend-multiply sm:h-9"
          />
        </Link>

        {/* Center: Clean Horizontal Links with Active White Pill */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {NAV_LINKS.map((link) => {
            const active = isLinkActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-3.5 py-1.5 text-sm transition-all ${
                  active
                    ? "border border-slate-200/80 bg-white font-semibold text-[#071324] shadow-sm"
                    : "font-medium text-[#071324]/75 hover:text-[#0066FF]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Order Now Cobalt Pill + Sign In Link + Mobile Hamburger */}
        <div className="flex items-center gap-2.5 sm:gap-3.5">
          <Link
            href="/order"
            onClick={() => setMobileOpen(false)}
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#0066FF] px-4 py-2 text-xs font-semibold text-white shadow-md shadow-[#0066FF]/20 transition-all hover:bg-[#0052CC] active:scale-[0.97] sm:px-5 sm:py-2.5 sm:text-sm"
          >
            <span>Order Now</span>
            <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </Link>

          <Link
            href="/admin"
            onClick={() => setMobileOpen(false)}
            className="hidden px-2 py-1.5 text-sm font-semibold text-[#071324]/80 transition-colors hover:text-[#0066FF] sm:inline-flex"
          >
            Sign In
          </Link>

          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-[#071324] transition-colors hover:bg-[#F8FAFC] lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <div
        className={`mx-auto mt-2 grid max-w-7xl overflow-hidden rounded-3xl border border-white bg-white/95 shadow-xl transition-all duration-300 ease-out lg:hidden ${
          mobileOpen
            ? "grid-rows-[1fr] opacity-100"
            : "pointer-events-none grid-rows-[0fr] border-transparent opacity-0 shadow-none"
        }`}
      >
        <div className="min-h-0">
          <nav
            aria-label="Mobile Navigation"
            className="flex flex-col gap-1 px-4 py-4"
          >
            {NAV_LINKS.map((link) => {
              const active = isLinkActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex min-h-[48px] items-center rounded-xl px-3 text-sm font-semibold transition-colors ${
                    active
                      ? "bg-[#EEF4FC] text-[#0066FF]"
                      : "text-[#071324] hover:bg-[#F4F7FB] hover:text-[#0066FF]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="mt-1 flex min-h-[48px] items-center rounded-xl border-t border-slate-100 px-3 pt-2 text-sm font-semibold text-[#071324]/80 hover:text-[#0066FF]"
            >
              Sign In
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
