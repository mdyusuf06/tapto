import type { Metadata } from "next";
import ClientGallery from "@/components/ClientGallery";

export const metadata: Metadata = {
  title: "Client Installations — Trusted Across Bengaluru",
  description:
    "See Tapto smart NFC & QR stands deployed across 200+ cafes, salons, restaurants, and retail counters in Bengaluru.",
  alternates: {
    canonical: "https://tapto.co.in/clients",
  },
};

export default function ClientsPage() {
  return (
    <main className="bg-[#F4F7FB]">
      <ClientGallery />
    </main>
  );
}
