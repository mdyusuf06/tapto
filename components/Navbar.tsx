"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Menu, X } from "lucide-react";

const NAV_LINKS = [
  { label: "Home", href: "#top" },
  { label: "Our Products", href: "#stands" },
  { label: "Custom Orders", href: "#tapto-custom" },
  { label: "Clients", href: "#client-wall" },
  { label: "About Us", href: "#about-us" },
  { label: "Contact Us", href: "#contact" },
];

interface NavbarProps {
  onOrderClick?: () => void;
}

export default function Navbar({ onOrderClick }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleScrollTo = (href: string) => {
    setMobileOpen(false);
    if (href === "#top") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const el = document.querySelector(href);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleOrder = () => {
    setMobileOpen(false);
    if (onOrderClick) {
      onOrderClick();
    } else {
      handleScrollTo("#contact");
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#E2E8F0] bg-white">
      <div className="mx-auto flex h-18 max-w-[1320px] items-center justify-between px-4 sm:h-20 sm:px-6 lg:px-8">
        {/* Left: Seamless, Larger Tapto Logo */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            handleScrollTo("#top");
          }}
          className="flex shrink-0 items-center"
        >
          <Image
            src="/assets/tapto-logo.png"
            alt="Tapto"
            width={220}
            height={76}
            priority
            className="h-10 w-auto object-contain mix-blend-multiply sm:h-12"
          />
        </a>

        {/* Center: Clean Typographic Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-7 lg:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => {
                e.preventDefault();
                handleScrollTo(link.href);
              }}
              className="text-sm font-semibold text-[#071324]/75 transition-colors hover:text-[#0066FF]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right: Order Now CTA + Mobile Hamburger */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleOrder}
            className="swiss-btn-primary cursor-pointer rounded-full px-4 py-2 text-xs font-semibold sm:px-5 sm:py-2.5 sm:text-sm"
          >
            Order Now
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#E2E8F0] bg-white text-[#071324] transition-colors hover:bg-[#F8FAFC] lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Smooth Slide-Down Mobile Drawer */}
      <div
        className={`grid overflow-hidden border-t border-[#E2E8F0] bg-white transition-all duration-300 ease-out lg:hidden ${
          mobileOpen
            ? "grid-rows-[1fr] opacity-100"
            : "pointer-events-none grid-rows-[0fr] border-t-transparent opacity-0"
        }`}
      >
        <div className="min-h-0">
          <nav
            aria-label="Mobile Navigation"
            className="flex flex-col gap-1 px-4 py-4"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleScrollTo(link.href);
                }}
                className="flex min-h-[44px] items-center rounded-xl px-3 text-sm font-semibold text-[#071324] transition-colors hover:bg-[#F4F7FB] hover:text-[#0066FF]"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
}
