import React from "react";
import { FLAGSHIP_STANDS } from "@/lib/tapto-data";

export default function JsonLd() {
  const organizationId = "https://tapto.co.in/#organization";

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Organization", "LocalBusiness"],
        "@id": organizationId,
        name: "Tapto",
        alternateName: "Tapto NFC Solutions",
        url: "https://tapto.co.in",
        logo: "https://tapto.co.in/assets/tapto-logo.png",
        image: "https://tapto.co.in/assets/tapto-logo.png",
        founder: {
          "@type": "Person",
          name: "Mohammed Yusuf",
        },
        foundingDate: "2026-10",
        telephone: "+91-63603-70631",
        email: "taptonfcsolutions@gmail.com",
        sameAs: ["https://www.instagram.com/tapto.co.in?knvt=NjNyOXViMnVrdGpr"],
        address: {
          "@type": "PostalAddress",
          streetAddress: "Jayanagar",
          addressLocality: "Jayanagar, Bengaluru",
          addressRegion: "Karnataka",
          addressCountry: "IN",
        },
        areaServed: [
          "Indiranagar, Bengaluru",
          "Jayanagar, Bengaluru",
          "Koramangala, Bengaluru",
          "HSR Layout, Bengaluru",
          "JP Nagar, Bengaluru",
          "Whitefield, Bengaluru",
          "Kalyan Nagar, Bengaluru",
          "MG Road, Bengaluru",
          "Brigade Road, Bengaluru",
          "Bengaluru",
          "Karnataka",
          "India",
        ],
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: "4.9",
          reviewCount: "200",
        },
        description:
          "Custom NFC and QR Google Review stands, UPI payment stands, and bespoke acrylic NFC hardware serving 200+ cafes, salons, and retail businesses across Bengaluru and India.",
      },
      ...FLAGSHIP_STANDS.map((stand) => ({
        "@type": "Product",
        name: stand.name,
        description: stand.description,
        image: `https://tapto.co.in${stand.cardImage}`,
        category: "NFC Hardware",
        brand: {
          "@type": "Brand",
          name: "Tapto",
        },
        manufacturer: {
          "@id": organizationId,
        },
      })),
      {
        "@type": "Product",
        name: "Tapto Custom (Bespoke Shape / Acrylic Card / Menu Stand)",
        description:
          "Custom-built NFC and QR counter stands, restaurant table menu cards, frosted acrylic glass NFC cards, wood, metal, and die-cut brand silhouettes crafted in Bengaluru.",
        image: "https://tapto.co.in/assets/custom-1.jpg",
        category: "NFC Hardware",
        brand: {
          "@type": "Brand",
          name: "Tapto",
        },
        manufacturer: {
          "@id": organizationId,
        },
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
      }}
    />
  );
}
