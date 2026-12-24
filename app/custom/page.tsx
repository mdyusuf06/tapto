import type { Metadata } from "next";
import BespokeSection from "@/components/BespokeSection";

export const metadata: Metadata = {
  title: "Custom Orders — Bespoke NFC Hardware",
  description:
    "Bespoke NFC & QR hardware built to your exact design, shape, size, and material—acrylic glass cards, menu stands, wood, metal, and die-cut silhouettes.",
  alternates: {
    canonical: "https://tapto.co.in/custom",
  },
};

export default function CustomPage() {
  return (
    <main className="bg-[#F4F7FB]">
      <BespokeSection />
    </main>
  );
}
