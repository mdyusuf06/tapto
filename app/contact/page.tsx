import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MapPin, MessageCircle, Phone } from "lucide-react";

export const metadata: Metadata = {
  title: "Contact Us — Bengaluru Studio & WhatsApp",
  description:
    "Reach Tapto in Jayanagar, Bengaluru (+91 63603 70631) via WhatsApp or build your custom stand order online.",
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
    <main className="bg-white py-12 sm:py-20">
      <section className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left: Direct Bengaluru Contact Details */}
          <div className="lg:col-span-6">
            <p className="font-mono text-xs font-semibold tracking-[0.14em] text-[#0066FF] uppercase">
              Contact Tapto • Bengaluru
            </p>
            <h1 className="mt-2.5 text-3xl font-extrabold tracking-tight text-[#071324] sm:text-4xl lg:text-5xl">
              Let&apos;s Equip Your Counter.
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
              Have questions about custom shapes, multi-branch branding, or same-week Bengaluru delivery? Message us directly on WhatsApp or configure your stand order in seconds.
            </p>

            <div className="mt-8 space-y-4">
              <a
                href="tel:+916360370631"
                className="swiss-card flex min-h-[68px] items-center gap-4 rounded-2xl p-5 transition-colors hover:border-[#0066FF]/40"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EEF4FC] text-[#0066FF]">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-mono text-[11px] font-semibold text-slate-500 uppercase">
                    Phone / WhatsApp
                  </p>
                  <p className="mt-0.5 font-mono text-base font-bold text-[#071324]">
                    +91 63603 70631
                  </p>
                </div>
              </a>

              <div className="swiss-card flex min-h-[68px] items-center gap-4 rounded-2xl p-5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EEF4FC] text-[#0066FF]">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-mono text-[11px] font-semibold text-slate-500 uppercase">
                    Studio Address
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-[#071324]">
                    Jayanagar, Bengaluru, Karnataka, India
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Fast local studio dispatch &amp; pan-India shipping
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Direct WhatsApp & Order Builder Card */}
          <div className="lg:col-span-6">
            <div className="swiss-card flex h-full flex-col justify-between rounded-[32px] bg-[#F8FAFC] p-7 sm:p-10">
              <div>
                <p className="font-mono text-xs font-semibold tracking-[0.14em] text-[#0066FF] uppercase">
                  Fastest Way to Start
                </p>
                <h2 className="mt-2 text-2xl font-extrabold text-[#071324] sm:text-3xl">
                  Ready to Order Your Custom Stand?
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  Use our interactive order builder to choose your exact stand model, upload your optional brand logo, and enter your UPI ID, Google Maps link, or Instagram handle—all formatted cleanly for instant WhatsApp confirmation.
                </p>
              </div>

              <div className="mt-8 flex flex-col gap-3">
                <Link
                  href="/order"
                  className="swiss-btn-primary inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl px-6 text-base font-bold"
                >
                  <span>Build Your Stand Order</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <a
                  href={directChatUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[#071324] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#0F1E36]"
                >
                  <MessageCircle className="h-4 w-4 text-[#38BDF8]" />
                  <span>Direct WhatsApp Chat (+91 63603 70631)</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
