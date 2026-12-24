import type { Metadata } from "next";
import FlagshipSection from "@/components/FlagshipSection";

export const metadata: Metadata = {
  title: "Our Stands — Tapto Smart NFC & QR Stands",
  description:
    "Explore Tapto's Google Review Stand, Tapto's Payment Stand, and Tapto Duo (Google Review + Instagram) in 6×4 inch L-bend acrylic.",
};

export default function StandsPage() {
  return (
    <main className="bg-white">
      <FlagshipSection />
    </main>
  );
}
