import type { Metadata } from "next";
import FlagshipSection from "@/components/FlagshipSection";

export const metadata: Metadata = {
  title: "Our Stands — NFC Google Review, Payment & Duo Stands",
  description:
    "Shop Tapto's 6×4 inch L-bend acrylic NFC & QR counter stands in Bengaluru: Tapto's Google Review Stand, Tapto's Payment Stand, and Tapto Duo (Google Review + Instagram). Zero apps, zero batteries, ₹0 monthly fee.",
  alternates: {
    canonical: "https://tapto.co.in/stands",
  },
};

export default function StandsPage() {
  return (
    <main
      style={{
        backgroundColor: "#f8fbff",
        backgroundImage:
          "radial-gradient(ellipse 65% 55% at 50% 0%, rgba(208, 226, 255, 0.45) 0%, transparent 70%), radial-gradient(rgba(0, 102, 255, 0.05) 1px, transparent 1px)",
        backgroundSize: "100% 100%, 22px 22px",
      }}
      className="relative -mt-[76px] min-h-screen px-4 pt-28 pb-20 sm:px-6 sm:pt-32"
    >
      <FlagshipSection />
    </main>
  );
}
