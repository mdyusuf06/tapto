"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="w-full border-t border-[#E2E8F0] bg-[#F8FAFC] py-10">
      <div className="mx-auto flex max-w-[1320px] flex-col items-start justify-between gap-6 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
        <div className="flex flex-col gap-2">
          <Link href="/" className="inline-flex w-fit items-center">
            <Image
              src="/assets/tapto-logo.jpg"
              alt="Tapto"
              width={160}
              height={55}
              className="h-9 w-auto object-contain mix-blend-multiply"
            />
          </Link>
          <p className="text-xs text-[#071324]/60">
            Smart NFC &amp; QR Hardware • Jayanagar, Bengaluru • +91 63603 70631
          </p>
        </div>

        <nav className="flex flex-wrap items-center gap-6 text-xs font-semibold text-[#071324]/70">
          <Link href="/" className="hover:text-[#0066FF]">
            Home
          </Link>
          <Link href="/stands" className="hover:text-[#0066FF]">
            Our Stands
          </Link>
          <Link href="/custom" className="hover:text-[#0066FF]">
            Custom Orders
          </Link>
          <Link href="/clients" className="hover:text-[#0066FF]">
            Clients
          </Link>
          <Link href="/about" className="hover:text-[#0066FF]">
            About Us
          </Link>
          <Link href="/contact" className="hover:text-[#0066FF]">
            Contact Us
          </Link>
        </nav>

        <p className="font-mono text-xs text-[#071324]/50">
          © 2026 Tapto Contactless
        </p>
      </div>
    </footer>
  );
}
