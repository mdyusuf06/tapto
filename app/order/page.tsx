import type { Metadata } from "next";
import OrderBuilder from "@/components/OrderBuilder";

export const metadata: Metadata = {
  title: "Order Custom NFC Google Review & UPI Payment Stand",
  description:
    "Configure your Tapto NFC Google Review stand, UPI Payment stand, Tapto Duo, or bespoke Tapto Custom hardware online with optional brand logo upload and instant WhatsApp ordering.",
  alternates: {
    canonical: "https://tapto.co.in/order",
  },
};

export default function OrderPage() {
  return <OrderBuilder />;
}
