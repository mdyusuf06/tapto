import type { Metadata } from "next";
import AboutSection from "@/components/AboutSection";

export const metadata: Metadata = {
  title: "About Tapto — Bengaluru Smart NFC & QR Hardware Story",
  description:
    "Founded in Bengaluru by V S Mohammed Yusuf in October 2026, Tapto powers 200+ cafes, salons, and retail venues with 500+ custom NFC & QR stands delivered across India.",
  alternates: {
    canonical: "https://tapto.co.in/about",
  },
};

export default function AboutPage() {
  return (
    <main className="min-h-screen">
      <AboutSection />
    </main>
  );
}
