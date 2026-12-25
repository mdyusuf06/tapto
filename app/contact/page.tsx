import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Mail, MapPin, MessageCircle } from "lucide-react";
import ContactEnquiryForm from "@/components/ContactEnquiryForm";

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

export const metadata: Metadata = {
  title: "Contact Us — Bengaluru Studio & WhatsApp",
  description:
    "Reach Tapto in Jayanagar, Bengaluru (+91 63603 70631, taptonfcsolutions@gmail.com) via WhatsApp, email, or Instagram (@taptonfcsolutions).",
  alternates: {
    canonical: "https://tapto.co.in/contact",
  },
};

export default function ContactPage() {
  const directChatUrl =
    "https://wa.me/916360370631?text=" +
    encodeURIComponent(
      "Hi Tapto! I'd like to inquire about smart NFC & QR stands for my business."
    );

  return (
    <main className="min-h-screen py-12 sm:py-16">
      <section className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white bg-white/95 px-4 py-1.5 font-mono text-[11px] font-bold tracking-[0.14em] text-[#0066FF] uppercase shadow-xs">
            CONTACT TAPTO • BENGALURU
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#071324] sm:text-5xl">
            Let&apos;s Equip Your Counter.
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-600 sm:text-base">
            Message us directly on WhatsApp, reach out via email or Instagram, or configure a stand order online.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Left Dark Navy Card */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-[28px] bg-[#061530] p-8 text-white shadow-xl lg:col-span-5">
            {/* Subtle Cobalt Arc Decoration */}
            <svg
              aria-hidden="true"
              viewBox="0 0 240 240"
              fill="none"
              className="pointer-events-none absolute -right-8 -bottom-8 h-[220px] w-[220px] opacity-20 select-none"
            >
              <path
                d="M190 40C130 90 130 160 190 210"
                stroke="#3B82F6"
                strokeWidth="12"
                strokeLinecap="round"
              />
              <path
                d="M140 20C65 85 65 165 140 230"
                stroke="#60A5FA"
                strokeWidth="12"
                strokeLinecap="round"
              />
            </svg>

            <div className="relative z-10">
              <p className="font-mono text-xs font-semibold tracking-[0.14em] text-[#60A5FA] uppercase">
                Direct Channels
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
                Bengaluru Production Studio
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-blue-100/80">
                Fast local dispatch across Bengaluru and pan-India courier shipping for cafes, salons, restaurants, and retail chains.
              </p>

              <div className="mt-7 space-y-4">
                <a
                  href={directChatUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[56px] items-center gap-4 rounded-2xl border border-white/15 bg-white/10 p-4 transition-colors hover:bg-white/15"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0066FF] text-white">
                    <MessageCircle className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-mono text-[10px] font-semibold tracking-wider text-blue-200 uppercase">
                      WhatsApp Direct
                    </p>
                    <p className="mt-0.5 font-mono text-sm font-bold text-white sm:text-base">
                      +91 63603 70631
                    </p>
                  </div>
                </a>

                <a
                  href="mailto:taptonfcsolutions@gmail.com"
                  className="flex min-h-[56px] items-center gap-4 rounded-2xl border border-white/15 bg-white/5 p-4 transition-colors hover:bg-white/10"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#60A5FA]">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] font-semibold tracking-wider text-blue-200 uppercase">
                      Email
                    </p>
                    <p className="mt-0.5 truncate text-sm font-bold text-white">
                      taptonfcsolutions@gmail.com
                    </p>
                  </div>
                </a>

                <a
                  href="https://www.instagram.com/taptonfcsolutions/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[56px] items-center gap-4 rounded-2xl border border-white/15 bg-white/5 p-4 transition-colors hover:bg-white/10"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#60A5FA]">
                    <InstagramIcon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-mono text-[10px] font-semibold tracking-wider text-blue-200 uppercase">
                      Instagram
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-white">
                      @taptonfcsolutions
                    </p>
                  </div>
                </a>

                <div className="flex min-h-[56px] items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#60A5FA]">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-mono text-[10px] font-semibold tracking-wider text-blue-200 uppercase">
                      Studio Location
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-white">
                      Jayanagar, Bengaluru, Karnataka
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative z-10 mt-7 border-t border-white/10 pt-5">
              <Link
                href="/order"
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-[#0066FF] shadow-md transition-all hover:bg-blue-50"
              >
                <span>Open Stand Configurator</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Right Floating White Form Card */}
          <div className="lg:col-span-7">
            <ContactEnquiryForm />
          </div>
        </div>
      </section>
    </main>
  );
}
