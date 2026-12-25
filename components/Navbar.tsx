"use client";

import React, { useEffect, useState } from "react";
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
  const [isScrolled, setIsScrolled] = useState(false);
  const [logoSrc, setLogoSrc] = useState("/assets/tapto-logo.png");

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 12);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isLinkActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname?.startsWith(`${href}/`);
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-colors duration-200 ${
        isScrolled
          ? "border-b border-slate-100 bg-white/95 shadow-xs"
          : "border-b border-white/60 bg-white/80 backdrop-blur-md"
      }`}
    >
      <div className="mx-auto flex h-[76px] max-w-[1320px] items-center justify-between px-4 sm:px-6 lg:px-8">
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
            className="h-9 w-auto object-contain brightness-[1.04] contrast-[1.08] mix-blend-multiply sm:h-10"
          />
        </Link>

        {/* Center: Horizontal Navigation Links with Active Blue Underline */}
        <nav
          aria-label="Primary Navigation"
          className="hidden h-full items-center gap-7 lg:flex"
        >
          {NAV_LINKS.map((link) => {
            const active = isLinkActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`inline-flex h-full items-center border-b-2 text-sm font-semibold transition-colors ${
                  active
                    ? "border-[#0066FF] text-[#0066FF]"
                    : "border-transparent text-[#071324]/75 hover:text-[#0066FF]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Order Now CTA + Mobile Hamburger */}
        <div className="flex items-center gap-2.5">
          <Link
            href="/order"
            onClick={() => setMobileOpen(false)}
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#0066FF] px-4 py-2 text-xs font-semibold text-white shadow-md shadow-[#0066FF]/20 transition-all hover:bg-[#0052CC] active:scale-[0.97] sm:px-6 sm:py-2.5 sm:text-sm"
          >
            <span>Order Now</span>
            <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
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
        className={`grid overflow-hidden border-t border-slate-100 bg-white transition-all duration-300 ease-out lg:hidden ${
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
