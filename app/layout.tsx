import type { Metadata } from "next";
import "./globals.css";
import SiteShell from "@/components/SiteShell";

export const metadata: Metadata = {
  title: "Tapto — Smart NFC & QR Counter Stands | Bengaluru",
  description:
    "Precision 6×4 inch L-bend acrylic NFC & QR counter stands for UPI payments, Google reviews, and dual social growth. Engineered in Bengaluru.",
  keywords: [
    "Tapto",
    "NFC Payment Stand",
    "Google Review NFC Stand",
    "UPI NFC Stand Bengaluru",
    "Custom Acrylic NFC Stands",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-white text-[#071324] selection:bg-[#0066FF]/15 selection:text-[#071324]">
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
