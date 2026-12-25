import type { Metadata } from "next";
import ClientGallery from "@/components/ClientGallery";
import TestimonialCarousel from "@/components/TestimonialCarousel";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Client Installations Across Bengaluru & India",
  description:
    "Explore 200+ cafes, luxury salons, restaurants, and retail counters across Indiranagar, Jayanagar, Koramangala, HSR Layout, and Whitefield using Tapto smart NFC & QR stands.",
  alternates: {
    canonical: "https://tapto.co.in/clients",
  },
};

export default function ClientsPage() {
  return (
    <main className="min-h-screen pb-16 md:pb-8">
      <ClientGallery />
      <TestimonialCarousel className="mx-auto mt-14 mb-8 w-full max-w-6xl px-4" />
    </main>
  );
}
