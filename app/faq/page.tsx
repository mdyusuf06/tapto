import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import FaqSection from "@/components/FaqSection";
import { TAPTO_FAQS } from "@/lib/tapto-data";

export const metadata: Metadata = {
  title: "FAQs — Everything About Tapto NFC & QR Stands",
  description:
    "Frequently asked questions about Tapto custom NFC Google Review stands, UPI payment stands, iOS & Android tap compatibility, custom sizing, and Bengaluru delivery.",
  alternates: {
    canonical: "https://tapto.co.in/faq",
  },
};

export default function FaqPage() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: TAPTO_FAQS.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <main className="min-h-screen pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqSchema).replace(/</g, "\\u003c"),
        }}
      />

      <FaqSection headingAs="h1" />

      <section className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-6 text-center shadow-xs sm:flex-row sm:text-left">
          <div>
            <p className="text-sm font-extrabold text-[#071324] sm:text-base">
              Still have a custom hardware question?
            </p>
            <p className="mt-1 text-xs text-slate-600 sm:text-sm">
              Reach out on WhatsApp or configure your custom stand directly online.
            </p>
          </div>
          <Link
            href="/order"
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#0066FF] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#0052CC]"
          >
            <span>Order Custom Stand</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </main>
  );
}
