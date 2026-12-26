"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, ExternalLink } from "lucide-react";

export default function ContactEnquiryForm() {
  const [name, setName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!name.trim()) {
      setErrorMsg("Please enter your name.");
      return;
    }
    if (!phone.trim()) {
      setErrorMsg("Please enter your phone or WhatsApp number.");
      return;
    }
    if (!message.trim()) {
      setErrorMsg("Please let us know what stands or custom build you need.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          businessName: businessName.trim(),
          phone: phone.trim(),
          message: message.trim(),
        }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as {
          error?: string;
        };
        setErrorMsg(data.error || "Please check your enquiry details.");
        setIsSubmitting(false);
        return;
      }
    } catch {
      // Allow WhatsApp fallback if network temporarily fails
    }

    const lines = [
      `Hello Tapto Team! Quick website enquiry:`,
      ``,
      `*Name:* ${name.trim()}`,
      businessName.trim() ? `*Business:* ${businessName.trim()}` : null,
      `*Phone / WhatsApp:* ${phone.trim()}`,
      `*Enquiry:* ${message.trim()}`,
    ].filter(Boolean);

    const waUrl = `https://wa.me/916360370631?text=${encodeURIComponent(
      lines.join("\n")
    )}`;
    setIsSubmitting(false);
    setSubmittedUrl(waUrl);
    window.open(waUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex h-full flex-col justify-between rounded-[24px] border border-slate-200/80 bg-white p-5 shadow-[0_14px_40px_-15px_rgba(0,102,255,0.12)] md:rounded-[28px] md:p-8"
    >
      <div>
        <span className="inline-flex items-center rounded-full bg-[#EEF4FC] px-3 py-1 font-mono text-[11px] font-bold tracking-[0.14em] text-[#0066FF] uppercase">
          Quick WhatsApp Enquiry
        </span>
        <h2 className="mt-2.5 text-xl font-extrabold text-[#071324] sm:text-3xl">
          Tell Us About Your Counter
        </h2>
        <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600 sm:text-sm">
          Have a question on multi-branch quantities or bespoke designs? Send a note straight to our Bengaluru WhatsApp desk.
        </p>

        <div className="mt-5 space-y-3.5">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[11px] font-bold tracking-wide text-slate-600 uppercase">
                Your Name <span className="text-[#0066FF]">*</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Rahul Sharma"
                className="min-h-[48px] w-full rounded-xl border border-slate-200 bg-slate-50/80 px-4 text-[16px] text-[#071324] transition-colors outline-none focus:border-[#0066FF] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-bold tracking-wide text-slate-600 uppercase">
                Business / Brand Name
              </label>
              <input
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="The Bloom Cafe"
                className="min-h-[48px] w-full rounded-xl border border-slate-200 bg-slate-50/80 px-4 text-[16px] text-[#071324] transition-colors outline-none focus:border-[#0066FF] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-bold tracking-wide text-slate-600 uppercase">
              Phone / WhatsApp Number <span className="text-[#0066FF]">*</span>
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98XXX XXXXX"
              className="min-h-[48px] w-full rounded-xl border border-slate-200 bg-slate-50/80 px-4 text-[16px] text-[#071324] transition-colors outline-none focus:border-[#0066FF] focus:bg-white"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-bold tracking-wide text-slate-600 uppercase">
              Message / Stand Requirement <span className="text-[#0066FF]">*</span>
            </label>
            <textarea
              required
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="e.g., Looking for 5 Google Review stands + 2 Payment stands"
              className="min-h-[48px] w-full resize-y rounded-xl border border-slate-200 bg-slate-50/80 p-4 text-[16px] text-[#071324] transition-colors outline-none focus:border-[#0066FF] focus:bg-white"
            />
          </div>

          {errorMsg && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
              {errorMsg}
            </div>
          )}
        </div>
      </div>

      <div className="mt-5 space-y-3">
        <motion.button
          type="submit"
          disabled={isSubmitting}
          whileTap={{ scale: 0.97 }}
          className="inline-flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0066FF] px-6 text-[15px] font-bold text-white shadow-md shadow-[#0066FF]/25 transition-colors hover:bg-[#0052CC] disabled:opacity-60"
        >
          <span>{isSubmitting ? "Sending..." : "Send Enquiry on WhatsApp"}</span>
          <ArrowRight className="h-4 w-4" />
        </motion.button>

        {submittedUrl && (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#071324]">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>Enquiry formatted for WhatsApp!</span>
            </div>
            <a
              href={submittedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[36px] items-center gap-1 rounded-full bg-[#071324] px-3 py-1 text-xs font-bold text-white"
            >
              <span>Open</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        )}
      </div>
    </form>
  );
}
