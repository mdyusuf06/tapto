"use client";

import React from "react";
import Image from "next/image";

export default function Footer() {
  return (
    <footer className="w-full border-t border-[#E2E8F0] bg-[#F8FAFC] py-10">
      <div className="mx-auto flex max-w-[1320px] flex-col items-start justify-between gap-6 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
        <div className="flex flex-col gap-2">
          <Image
            src="/assets/tapto-logo.png"
            alt="Tapto"
            width={160}
            height={55}
            className="h-9 w-auto object-contain mix-blend-multiply"
          />
          <p className="text-xs text-[#071324]/60">
            Smart NFC &amp; QR Hardware • Jayanagar, Bengaluru • +91 63603 70631
          </p>
        </div>

        <nav className="flex flex-wrap items-center gap-6 text-xs font-semibold text-[#071324]/70">
          <a href="#top" className="hover:text-[#0066FF]">
            Home
          </a>
          <a href="#stands" className="hover:text-[#0066FF]">
            Our Products
          </a>
          <a href="#tapto-custom" className="hover:text-[#0066FF]">
            Custom Orders
          </a>
          <a href="#client-wall" className="hover:text-[#0066FF]">
            Clients
          </a>
          <a href="#about-us" className="hover:text-[#0066FF]">
            About Us
          </a>
          <a href="#contact" className="hover:text-[#0066FF]">
            Contact Us
          </a>
        </nav>

        <p className="font-mono text-xs text-[#071324]/50">
          © 2026 Tapto Contactless
        </p>
      </div>
    </footer>
  );
}
