import type { Metadata } from "next";
import FlagshipSection from "@/components/FlagshipSection";

export const metadata: Metadata = {
  title: "Our Stands — Smart NFC & QR Google Review & Payment Stands",
  description:
    "Explore Tapto's Google Review Stand, Tapto's Payment Stand, and Tapto Duo (Google Review + Instagram) in 6×4 inch L-bend acrylic.",
  alternates: {
    canonical: "https://tapto.co.in/stands",
  },
};

export default function StandsPage() {
  return (
    <main className="min-h-screen">
      <FlagshipSection />
    </main>
  );
}
