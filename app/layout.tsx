import type { Metadata } from "next";
import "./globals.css";
import SiteShell from "@/components/SiteShell";
import JsonLd from "@/components/JsonLd";

export const metadata: Metadata = {
  metadataBase: new URL("https://tapto.co.in"),
  title: {
    default: "Tapto — Custom NFC & QR Google Review & Payment Stands in Bengaluru",
    template: "%s | Tapto",
  },
  description:
    "Tapto builds custom NFC and QR Google Review stands, UPI payment stands, and bespoke acrylic NFC cards in Bengaluru. 500+ stands delivered across 200+ cafes, salons & businesses in India. Zero apps, zero batteries, ₹0 monthly fee.",
  keywords: [
    "Tapto",
    "Tapto NFC",
    "Tapto NFC Solutions",
    "tapto.co.in",
    "NFC Google review stand India",
    "NFC Google review stand Bengaluru",
    "NFC review stand Bangalore",
    "custom NFC stand Bengaluru",
    "tap to review Google stand",
    "Google review QR stand",
    "NFC UPI payment stand",
    "smart payment QR stand",
    "Tapto Duo",
    "Google review and Instagram stand",
    "acrylic NFC stand",
    "bespoke NFC display stand",
    "contactless review stand",
    "restaurant NFC stand Bangalore",
    "cafe NFC stand Bengaluru",
    "salon NFC review stand",
    "NFC stand Indiranagar",
    "NFC stand Jayanagar",
    "NFC stand Koramangala",
    "NFC stand HSR Layout",
    "NFC stand JP Nagar",
    "NFC stand Whitefield",
    "NFC stand Kalyan Nagar",
    "NFC stand MG Road",
    "NFC stand Brigade Road",
    "NFC stand Karnataka",
    "best NFC review stand India",
    "no subscription NFC stand",
    "NTAG215 NFC stand",
    "smart business counter stand",
    "one tap Google review card",
  ],
  alternates: {
    canonical: "https://tapto.co.in",
  },
  openGraph: {
    title: "Tapto — Custom NFC & QR Google Review & Payment Stands in Bengaluru",
    description:
      "Tapto builds custom NFC and QR Google Review stands, UPI payment stands, and bespoke acrylic NFC cards in Bengaluru. 500+ stands delivered across 200+ cafes, salons & businesses in India. Zero apps, zero batteries, ₹0 monthly fee.",
    url: "https://tapto.co.in",
    siteName: "Tapto",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/assets/tapto-logo.jpg",
        width: 1200,
        height: 630,
        alt: "Tapto — Custom NFC & QR Google Review & Payment Stands in Bengaluru",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Tapto — Custom NFC & QR Google Review & Payment Stands in Bengaluru",
    description:
      "Custom NFC and QR Google Review stands, UPI payment stands, and bespoke acrylic NFC cards in Bengaluru. Zero apps, zero batteries, ₹0 monthly fee.",
    images: ["/assets/tapto-logo.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full text-[#071324] selection:bg-[#0066FF]/15 selection:text-[#071324]">
        <JsonLd />
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
