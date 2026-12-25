import type { Metadata } from "next";
import FlagshipSection from "@/components/FlagshipSection";

export const metadata: Metadata = {
  title: "NFC Google Review, UPI Payment & Duo Counter Stands",
  description:
    "Shop Tapto's 6×4 inch L-bend acrylic NFC & QR counter stands in Bengaluru: Tapto's Google Review Stand, Tapto's Payment Stand, and Tapto Duo (Google Review + Instagram). Zero apps, zero batteries, ₹0 monthly fee.",
  alternates: {
    canonical: "https://tapto.co.in/stands",
  },
};

export default function StandsPage() {
  return (
    <main className="min-h-screen pb-28 md:pb-20">
      <FlagshipSection />
    </main>
  );
}
