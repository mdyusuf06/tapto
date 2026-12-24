import React from "react";
import { FLAGSHIP_STANDS, TAPTO_FAQS } from "@/lib/tapto-data";

export default function JsonLd() {
  const organizationId = "https://tapto.co.in/#organization";

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Organization", "LocalBusiness"],
        "@id": organizationId,
        name: "Tapto",
        url: "https://tapto.co.in",
        logo: "https://tapto.co.in/assets/tapto-logo.jpg",
        image: "https://tapto.co.in/assets/tapto-logo.jpg",
        founder: {
          "@type": "Person",
          name: "V S Mohammed Yusuf",
        },
        foundingDate: "2026-10",
        telephone: "+91-63603-70631",
        address: {
          "@type": "PostalAddress",
          streetAddress: "Jayanagar",
          addressLocality: "Bengaluru",
          addressRegion: "Karnataka",
          addressCountry: "IN",
        },
        areaServed: ["Bengaluru", "Karnataka", "India"],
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
        "@type": "FAQPage",
        mainEntity: TAPTO_FAQS.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
    />
  );
}
