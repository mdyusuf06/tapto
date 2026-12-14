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
      className="mx-auto w-full max-w-[1320px] scroll-mt-20 bg-white px-4 py-12 sm:px-6 sm:py-20 lg:px-8"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-12">
        {/* Left / Top Column: Quick-Action Contact Bar */}
        <div className="flex flex-col justify-between lg:col-span-5">
          <div>
            <p className="font-mono text-xs font-semibold tracking-[0.14em] text-[#0066FF] uppercase">
              Direct Order &amp; Enquiry
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#071324] sm:text-4xl">
              Order Your Tapto Stands
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base">
              Order single flagship counter stands or request bespoke Tapto Custom hardware tailored to your brand.
            </p>

            {/* Mobile-First One-Tap WhatsApp Direct Button */}
            <a
              href={directChatUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[#071324] px-5 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#0F1E36]"
            >
              <MessageCircle className="h-4 w-4 text-[#38BDF8]" />
              <span>WhatsApp Direct Order • +91 63603 70631</span>
            </a>

            {/* Clickable Phone & Location Pills */}
            <div className="mt-3.5 flex flex-wrap gap-2.5">
              <a
                href="tel:+916360370631"
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2 font-mono text-xs font-semibold text-[#071324] hover:border-[#0066FF]"
              >
                <Phone className="h-3.5 w-3.5 text-[#0066FF]" />
                <span>+91 63603 70631</span>
              </a>

              <div className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2 text-xs font-semibold text-[#071324]">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#0066FF]" />
                <span className="truncate">Jayanagar, Bengaluru</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right / Bottom Column: Touch-Optimized Enquiry Form (16px inputs prevent iOS zoom) */}
        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="swiss-card rounded-[28px] p-5 sm:p-8"
          >
            <h3 className="text-lg font-extrabold text-[#071324] sm:text-xl">
              Fast WhatsApp Order Summary
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Submitting opens WhatsApp with your pre-formatted order details.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                  className="min-h-[48px] w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 text-[16px] text-[#071324] outline-none transition-colors focus:border-[#0066FF] focus:bg-white"
                />
              </div>

              <div>
                <label
                  htmlFor="order-phone"
                  className="mb-1.5 block text-xs font-semibold text-[#071324]"
                >
                  Phone / WhatsApp *
                </label>
                <input
                  id="order-phone"
                  type="tel"
                  required
                  value={contactNumber}
                  onChange={(e) => setContactNumber(e.target.value)}
                  placeholder="+91 98XXX XXXXX"
                  className="min-h-[48px] w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 text-[16px] text-[#071324] outline-none transition-colors focus:border-[#0066FF] focus:bg-white"
                />
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="order-product"
                  className="mb-1.5 block text-xs font-semibold text-[#071324]"
                >
                  Stand / Product Type
                </label>
                <select
                  id="order-product"
                  value={selectedProduct}
                  onChange={(e) => onProductChange(e.target.value)}
                  className="min-h-[48px] w-full cursor-pointer rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 text-[16px] font-medium text-[#071324] outline-none transition-colors focus:border-[#0066FF] focus:bg-white"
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
                  className="min-h-[48px] w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 font-mono text-[16px] font-semibold text-[#071324] outline-none transition-colors focus:border-[#0066FF] focus:bg-white"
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
                className="min-h-[96px] w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-3 text-[16px] text-[#071324] outline-none transition-colors focus:border-[#0066FF] focus:bg-white"
              />
            </div>

            <button
              type="submit"
              className="mt-5 inline-flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#0066FF] text-base font-bold text-white shadow-lg shadow-[#0066FF]/25 transition-colors hover:bg-[#0052D4]"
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
