"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Our Stands", href: "/stands" },
  { label: "Custom Orders", href: "/custom" },
  { label: "Clients", href: "/clients" },
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isLinkActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname?.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#E2E8F0] bg-white">
      <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between px-4 sm:h-20 sm:px-6 lg:px-8">
        {/* Left: Seamless, Larger Tapto Logo */}
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="flex shrink-0 items-center"
        >
          <Image
            src="/assets/tapto-logo.jpg"
            alt="Tapto"
            width={220}
            height={76}
            priority
            className="h-9 w-auto object-contain mix-blend-multiply sm:h-12"
          />
        </Link>

        {/* Center: Real Next.js Route Links with Active Highlight */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-7 lg:flex"
        >
          {NAV_LINKS.map((link) => {
            const active = isLinkActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-semibold transition-colors ${
                  active
                    ? "text-[#0066FF]"
                    : "text-[#071324]/75 hover:text-[#0066FF]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Order Now CTA -> /order + Mobile Hamburger */}
        <div className="flex items-center gap-2.5">
          <Link
            href="/order"
            onClick={() => setMobileOpen(false)}
            className="swiss-btn-primary inline-flex items-center justify-center rounded-full px-3.5 py-2 text-xs font-semibold sm:px-5 sm:py-2.5 sm:text-sm"
          >
            Order Now
          </Link>

          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#E2E8F0] bg-white text-[#071324] transition-colors hover:bg-[#F8FAFC] lg:hidden"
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
            {NAV_LINKS.map((link) => {
              const active = isLinkActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex min-h-[44px] items-center rounded-xl px-3 text-sm font-semibold transition-colors ${
                    active
                      ? "bg-[#EEF4FC] text-[#0066FF]"
                      : "text-[#071324] hover:bg-[#F4F7FB] hover:text-[#0066FF]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
}
