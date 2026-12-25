import type { Metadata } from "next";
import AboutSection from "@/components/AboutSection";

export const metadata: Metadata = {
  title: "About Us — Smart NFC Hardware | Bengaluru",
  description:
    "Launched in October 2026 in Bengaluru by V S Mohammed Yusuf, Tapto powers 200+ venues with 500+ smart NFC & QR stands.",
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
