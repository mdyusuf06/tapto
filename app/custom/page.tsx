import type { Metadata } from "next";
import BespokeSection from "@/components/BespokeSection";

export const metadata: Metadata = {
  title: "Custom NFC Stands, Acrylic Glass Cards & Table Menu Stands",
  description:
    "Order Tapto Custom bespoke NFC hardware in Bengaluru & India—custom die-cut brand silhouettes, frosted acrylic glass NFC cards, wood, metal, and QR restaurant table menu stands.",
  alternates: {
    canonical: "https://tapto.co.in/custom",
  },
};

export default function CustomPage() {
  return (
    <main className="min-h-screen">
      <BespokeSection />
    </main>
  );
}
