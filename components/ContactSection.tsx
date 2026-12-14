"use client";

import React, { useMemo, useState } from "react";
import { MapPin, MessageCircle, Phone, Send } from "lucide-react";
import { ORDER_PRODUCT_OPTIONS } from "@/lib/tapto-data";

interface ContactSectionProps {
  selectedProduct: string;
  onProductChange: (product: string) => void;
}

export default function ContactSection({
  selectedProduct,
  onProductChange,
}: ContactSectionProps) {
  const [businessName, setBusinessName] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [quantity, setQuantity] = useState("5");
  const [notes, setNotes] = useState("");

  const handleProductSelect = (value: string) => {
    onProductChange(value);
  };

  const whatsappSummary = useMemo(() => {
    const brand = businessName.trim() || "My Business";
    const phone = contactNumber.trim() || "Not provided";
    const noteLine = notes.trim() ? `\nNotes: ${notes.trim()}` : "";
    return `Hi Tapto Team, I'd like to place an order:\n• Business Name: ${brand}\n• Contact Number: ${phone}\n• Product: ${selectedProduct}\n• Quantity: ${quantity || "1"} pcs${noteLine}`;
  }, [businessName, contactNumber, selectedProduct, quantity, notes]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const url = `https://wa.me/916360370631?text=${encodeURIComponent(
      whatsappSummary
    )}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const directChatUrl =
    "https://wa.me/916360370631?text=" +
    encodeURIComponent(
      "Hi Tapto! I'd like to inquire about smart NFC & QR stands for my business."
    );

  return (
    <section
      id="contact"
      className="mx-auto w-full max-w-[1320px] scroll-mt-20 bg-white px-4 py-16 sm:px-6 lg:px-8"
    >
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left Column: Direct Bengaluru Contact Details */}
        <div className="flex flex-col justify-between lg:col-span-5">
          <div>
            <p className="font-mono text-xs font-semibold tracking-[0.14em] text-[#0066FF] uppercase">
              Direct Order &amp; Inquiry
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#071324] sm:text-4xl">
              Order Your Tapto Stands
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#071324]/70 sm:text-base">
              Order single flagship counter stands or request bespoke Tapto Custom hardware tailored to your brand.
            </p>

            <div className="mt-8 space-y-4">
              <div className="swiss-card flex items-start gap-4 rounded-2xl p-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF4FC] text-[#0066FF]">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-mono text-[11px] font-semibold text-[#071324]/55 uppercase">
                    Phone / WhatsApp
                  </p>
                  <a
                    href="tel:+916360370631"
                    className="mt-0.5 block font-mono text-base font-bold text-[#071324] hover:text-[#0066FF]"
                  >
                    +91 63603 70631
                  </a>
                </div>
              </div>

              <div className="swiss-card flex items-start gap-4 rounded-2xl p-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF4FC] text-[#0066FF]">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-mono text-[11px] font-semibold text-[#071324]/55 uppercase">
                    Studio Location
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-[#071324]">
                    Jayanagar, Bengaluru, Karnataka
                  </p>
                  <p className="mt-0.5 text-xs text-[#071324]/60">
                    Fast local delivery across Bengaluru &amp; pan-India shipping
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8">
            <a
              href={directChatUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="swiss-btn-secondary inline-flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-semibold sm:w-auto sm:px-7"
            >
              <MessageCircle className="h-4 w-4 text-[#0066FF]" />
              <span>WhatsApp Direct Chat</span>
            </a>
          </div>
        </div>

        {/* Right Column: Clean Fast Order Form */}
        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="swiss-card rounded-[28px] p-6 sm:p-8"
          >
            <h3 className="text-xl font-extrabold text-[#071324]">
              Fast WhatsApp Order Summary
            </h3>
            <p className="mt-1 text-xs text-[#071324]/60">
              Submitting opens WhatsApp with your pre-formatted order details.
            </p>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="order-business"
                  className="mb-1.5 block text-xs font-semibold text-[#071324]"
                >
                  Business Name *
                </label>
                <input
                  id="order-business"
                  type="text"
                  required
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g., Play Salon / The Bloom"
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-sm text-[#071324] outline-none transition-colors focus:border-[#0066FF] focus:bg-white"
                />
              </div>

              <div>
                <label
                  htmlFor="order-phone"
                  className="mb-1.5 block text-xs font-semibold text-[#071324]"
                >
                  Contact Number *
                </label>
                <input
                  id="order-phone"
                  type="tel"
                  required
                  value={contactNumber}
                  onChange={(e) => setContactNumber(e.target.value)}
                  placeholder="+91 98XXX XXXXX"
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-sm text-[#071324] outline-none transition-colors focus:border-[#0066FF] focus:bg-white"
                />
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label
                  htmlFor="order-product"
                  className="mb-1.5 block text-xs font-semibold text-[#071324]"
                >
                  Product Selection
                </label>
                <select
                  id="order-product"
                  value={selectedProduct}
                  onChange={(e) => handleProductSelect(e.target.value)}
                  className="w-full cursor-pointer rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-sm font-medium text-[#071324] outline-none transition-colors focus:border-[#0066FF] focus:bg-white"
                >
                  {ORDER_PRODUCT_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="order-qty"
                  className="mb-1.5 block text-xs font-semibold text-[#071324]"
                >
                  Quantity
                </label>
                <input
                  id="order-qty"
                  type="number"
                  min={1}
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 font-mono text-sm font-semibold text-[#071324] outline-none transition-colors focus:border-[#0066FF] focus:bg-white"
                />
              </div>
            </div>

            <div className="mt-4">
              <label
                htmlFor="order-notes"
                className="mb-1.5 block text-xs font-semibold text-[#071324]"
              >
                Custom Notes
              </label>
              <textarea
                id="order-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Share branch names, custom shape ideas, or links you want programmed..."
                className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-sm text-[#071324] outline-none transition-colors focus:border-[#0066FF] focus:bg-white"
              />
            </div>

            <button
              type="submit"
              className="swiss-btn-primary mt-6 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full py-3.5 text-sm font-semibold"
            >
              <Send className="h-4 w-4" />
              <span>Send WhatsApp Order Summary</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
