import type { Metadata } from "next";
import OrderBuilder from "@/components/OrderBuilder";

export const metadata: Metadata = {
  title: "Order Custom NFC Stand — Configure & Order",
  description:
    "Configure your Tapto NFC Google Review stand, Tapto Payment stand, Tapto Duo, or bespoke custom NFC hardware and order directly on WhatsApp.",
  alternates: {
    canonical: "https://tapto.co.in/order",
  },
};

export default function OrderPage() {
  return <OrderBuilder />;
}
