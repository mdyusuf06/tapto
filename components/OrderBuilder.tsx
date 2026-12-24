"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  ImagePlus,
  Loader2,
  MessageCircle,
  Sparkles,
  Star,
  Trash2,
} from "lucide-react";

type OrderProductId = "google-review" | "payment" | "duo" | "custom";

interface OrderProductOption {
  id: OrderProductId;
  name: string;
  shortDesc: string;
  badge?: string;
  badgeVariant?: "gold" | "blue";
  image: string;
}

const ORDER_PRODUCTS: OrderProductOption[] = [
  {
    id: "google-review",
    name: "Tapto's Google Review Stand",
    shortDesc: '6" × 4" L-bend acrylic stand with NFC tap + instant QR.',
    badge: "Best Selling",
    badgeVariant: "gold",
    image: "/assets/google-review-3d.png",
  },
  {
    id: "payment",
    name: "Tapto's Payment Stand",
    shortDesc: '6" × 4" NFC + dynamic UPI QR stand for instant checkout.',
    badge: "Newly Launched",
    badgeVariant: "blue",
    image: "/assets/payment-stand-3d.png",
  },
  {
    id: "duo",
    name: "Tapto Duo (Google Review + Instagram)",
    shortDesc: "Grow Google reviews and Instagram followers on one stand.",
    badge: "Best Selling",
    badgeVariant: "gold",
    image: "/assets/duo-stand-3d.png",
  },
  {
    id: "custom",
    name: "Tapto Custom (Bespoke Shape / Material)",
    shortDesc: "Any shape, size, or material — acrylic, wood, metal & glass.",
    image: "/assets/custom-1.jpg",
  },
];

function parseProductParam(raw: string | null): OrderProductId {
  if (raw === "payment") return "payment";
  if (raw === "duo" || raw === "dual") return "duo";
  if (raw === "custom") return "custom";
  return "google-review";
}

function OrderBuilderInner() {
  const searchParams = useSearchParams();
  const productParam = searchParams.get("product");

  const [productOverride, setProductOverride] = useState<{
    param: string | null;
    value: OrderProductId;
  } | null>(null);

  const selectedProduct: OrderProductId =
    productOverride && productOverride.param === productParam
      ? productOverride.value
      : parseProductParam(productParam);

  const [name, setName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [phone, setPhone] = useState("");
  const [quantity, setQuantity] = useState("1");

  // Conditional product-specific fields
  const [upiId, setUpiId] = useState("");
  const [googleMapsLink, setGoogleMapsLink] = useState("");
  const [instagramHandle, setInstagramHandle] = useState("");
  const [customRequirements, setCustomRequirements] = useState("");
  const [notes, setNotes] = useState("");

  // Optional logo upload state
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (logoPreview) URL.revokeObjectURL(logoPreview);
    };
  }, [logoPreview]);

  const activeOption =
    ORDER_PRODUCTS.find((item) => item.id === selectedProduct) ??
    ORDER_PRODUCTS[0];

  const handleFilePick = (file: File | undefined | null) => {
    if (!file) return;
    const validTypes = [
      "image/png",
      "image/jpeg",
      "image/jpg",
      "image/webp",
      "image/svg+xml",
    ];
    if (!validTypes.includes(file.type)) {
      setErrorMsg("Please select a PNG, JPG, WebP, or SVG logo file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg("Logo file size must be under 5 MB.");
      return;
    }
    setErrorMsg(null);
    if (logoPreview) URL.revokeObjectURL(logoPreview);
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  };

  const clearLogo = () => {
    if (logoPreview) URL.revokeObjectURL(logoPreview);
    setLogoFile(null);
    setLogoPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!name.trim()) {
      setErrorMsg("Please enter your name.");
      return;
    }
    if (!companyName.trim()) {
      setErrorMsg("Please enter your company or business name.");
      return;
    }
    if (!phone.trim()) {
      setErrorMsg("Please enter your phone or WhatsApp number.");
      return;
    }

    const parsedQty = Math.max(1, parseInt(quantity, 10) || 1);

    if (selectedProduct === "payment" && !upiId.trim()) {
      setErrorMsg("Please enter your UPI ID for Tapto's Payment Stand.");
      return;
    }
    if (selectedProduct === "duo") {
      if (!googleMapsLink.trim()) {
        setErrorMsg("Please enter your Google Maps or Google Business link.");
        return;
      }
      if (!instagramHandle.trim()) {
        setErrorMsg("Please enter your Instagram username or profile link.");
        return;
      }
    }
    if (selectedProduct === "custom" && !customRequirements.trim()) {
      setErrorMsg(
        "Please describe your preferred custom size, shape, or material."
      );
      return;
    }

    setIsSubmitting(true);

    let uploadedLogoUrl: string | null = null;
    if (logoFile) {
      try {
        const body = new FormData();
        body.append("file", logoFile);
        const res = await fetch("/api/order-logo", {
          method: "POST",
          body,
        });
        if (res.ok) {
          const json = (await res.json()) as { url?: string };
          if (json.url) uploadedLogoUrl = json.url;
        }
      } catch {
        // Fallback gracefully to filename reminder in WhatsApp message
      }
    }

    const lines: string[] = [
      `Hello Tapto Team! I would like to place a stand order:`,
      ``,
      `*Product:* ${activeOption.name}`,
      `*Name:* ${name.trim()}`,
      `*Business / Brand:* ${companyName.trim()}`,
      `*Phone / WhatsApp:* ${phone.trim()}`,
      `*Quantity:* ${parsedQty}`,
    ];

    if (selectedProduct === "payment") {
      lines.push(`*UPI ID:* ${upiId.trim()}`);
    } else if (selectedProduct === "duo") {
      lines.push(`*Google Maps / Review Link:* ${googleMapsLink.trim()}`);
      lines.push(`*Instagram:* ${instagramHandle.trim()}`);
    } else if (selectedProduct === "google-review" && googleMapsLink.trim()) {
      lines.push(`*Google Maps / Review Link:* ${googleMapsLink.trim()}`);
    } else if (selectedProduct === "custom") {
      lines.push(`*Custom Requirements:* ${customRequirements.trim()}`);
    }

    if (uploadedLogoUrl) {
      lines.push(`*Company Logo:* ${uploadedLogoUrl}`);
    } else if (logoFile) {
      lines.push(
        `*Company Logo:* ${logoFile.name} (I will attach the logo file here in WhatsApp)`
      );
    }

    if (notes.trim()) {
      lines.push(`*Additional Notes:* ${notes.trim()}`);
    }

    const waUrl = `https://wa.me/916360370631?text=${encodeURIComponent(
      lines.join("\n")
    )}`;

    setIsSubmitting(false);
    setSubmittedUrl(waUrl);
    window.open(waUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="min-h-screen bg-[#F4F7FB] py-10 sm:py-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mb-8 max-w-2xl text-center sm:mb-12"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-[11px] font-bold tracking-wider text-[#0066FF] uppercase">
            TAPTO ORDER BUILDER • BENGALURU
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#071324] sm:text-5xl">
            Configure Your Smart Stand
          </h1>
          <p className="mt-3 text-sm text-slate-600 sm:text-base">
            Select your stand model below, fill in your counter details, and
            send your order directly to our Bengaluru production team on
            WhatsApp.
          </p>
        </motion.div>

        {/* Step 1: Product Selector Cards */}
        <div className="mb-8">
          <p className="mb-3 px-1 text-xs font-bold tracking-wider text-slate-500 uppercase">
            1. Choose Your Product
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
            {ORDER_PRODUCTS.map((item) => {
              const isSelected = selectedProduct === item.id;
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    setProductOverride({ param: productParam, value: item.id });
                    setErrorMsg(null);
                  }}
                  className={`relative flex cursor-pointer flex-col justify-between rounded-2xl border p-4 text-left transition-all hover:-translate-y-0.5 ${
                    isSelected
                      ? "border-[#0066FF] bg-white ring-2 ring-[#0066FF]/20 shadow-[0_14px_30px_-10px_rgba(0,102,255,0.2)]"
                      : "border-slate-200/90 bg-white hover:border-slate-300"
                  }`}
                >
                  <div>
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-[#F8FAFC] p-1.5">
                        <img
                          src={item.image}
                          alt={`${item.name} — Tapto NFC & QR hardware preview`}
                          className="h-full w-full object-contain"
                        />
                      </div>
                      {item.badge ? (
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                            item.badgeVariant === "blue"
                              ? "bg-[#0066FF] text-white"
                              : "border border-amber-400/40 bg-amber-500/15 text-amber-800"
                          }`}
                        >
                          {item.badgeVariant === "blue" ? (
                            <Sparkles className="h-2.5 w-2.5" />
                          ) : (
                            <Star className="h-2.5 w-2.5 fill-amber-500 text-amber-600" />
                          )}
                          {item.badge}
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-[#071324] px-2.5 py-1 text-[10px] font-bold text-white">
                          Bespoke
                        </span>
                      )}
                    </div>
                    <h2 className="text-sm leading-snug font-bold text-[#071324]">
                      {item.name}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">
                      {item.shortDesc}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5">
                    <span
                      className={`text-[11px] font-bold ${
                        isSelected ? "text-[#0066FF]" : "text-slate-400"
                      }`}
                    >
                      {isSelected ? "Selected" : "Select model"}
                    </span>
                    <span
                      className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                        isSelected
                          ? "border-[#0066FF] bg-[#0066FF]"
                          : "border-slate-300 bg-white"
                      }`}
                    >
                      {isSelected && (
                        <span className="h-1.5 w-1.5 rounded-full bg-white" />
                      )}
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Order Configuration Form */}
        <motion.form
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          onSubmit={handleSubmit}
          className="rounded-[28px] border border-slate-200/80 bg-white p-6 shadow-[0_20px_40px_-15px_rgba(7,19,36,0.06)] sm:rounded-[36px] sm:p-10"
        >
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-6">
            <div>
              <p className="text-xs font-bold tracking-wider text-[#0066FF] uppercase">
                2. Business &amp; Stand Details
              </p>
              <h3 className="mt-1 text-lg font-extrabold text-[#071324] sm:text-xl">
                {activeOption.name}
              </h3>
            </div>
            <a
              href="https://wa.me/916360370631"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#F4F7FB] px-3.5 py-2 text-xs font-semibold text-[#071324] transition-colors hover:bg-slate-200/70"
            >
              <MessageCircle className="h-3.5 w-3.5 text-[#0066FF]" />
              Questions? +91 63603 70631
            </a>
          </div>

          <div className="space-y-5">
            {/* Core Required Fields */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
              <div>
                <label className="mb-1.5 block text-xs font-bold tracking-wider text-slate-600 uppercase">
                  Your Name <span className="text-[#0066FF]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Rahul Sharma"
                  className="min-h-[48px] w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 text-[16px] text-[#071324] transition-colors outline-none focus:border-[#0066FF] focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold tracking-wider text-slate-600 uppercase">
                  Company / Business Name{" "}
                  <span className="text-[#0066FF]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g., The Bloom Cafe"
                  className="min-h-[48px] w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 text-[16px] text-[#071324] transition-colors outline-none focus:border-[#0066FF] focus:bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
              <div>
                <label className="mb-1.5 block text-xs font-bold tracking-wider text-slate-600 uppercase">
                  Phone / WhatsApp Number{" "}
                  <span className="text-[#0066FF]">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98XXX XXXXX"
                  className="min-h-[48px] w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 text-[16px] text-[#071324] transition-colors outline-none focus:border-[#0066FF] focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold tracking-wider text-slate-600 uppercase">
                  Quantity <span className="text-[#0066FF]">*</span>
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="min-h-[48px] w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 text-[16px] text-[#071324] transition-colors outline-none focus:border-[#0066FF] focus:bg-white"
                />
              </div>
            </div>

            {/* Conditional Product-Specific Fields */}
            {selectedProduct === "payment" && (
              <div className="rounded-2xl border border-[#0066FF]/20 bg-[#EEF4FC]/70 p-4 sm:p-5">
                <label className="mb-1.5 block text-xs font-bold tracking-wider text-[#071324] uppercase">
                  UPI ID <span className="text-[#0066FF]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="yourbusiness@okaxis / yourname@ybl"
                  className="min-h-[48px] w-full rounded-xl border border-slate-200 bg-white px-4 text-[16px] text-[#071324] transition-colors outline-none focus:border-[#0066FF]"
                />
                <p className="mt-2 text-xs text-slate-600">
                  We&apos;ll encode your exact UPI ID into the QR code &amp; NFC
                  chip.
                </p>
              </div>
            )}

            {selectedProduct === "duo" && (
              <div className="space-y-4 rounded-2xl border border-[#0066FF]/20 bg-[#EEF4FC]/70 p-4 sm:p-5">
                <div>
                  <label className="mb-1.5 block text-xs font-bold tracking-wider text-[#071324] uppercase">
                    Google Maps / Review Link{" "}
                    <span className="text-[#0066FF]">*</span>
                  </label>
                  <input
                    type="text"
                    inputMode="url"
                    required
                    value={googleMapsLink}
                    onChange={(e) => setGoogleMapsLink(e.target.value)}
                    placeholder="https://maps.app.goo.gl/... or Google Business name"
                    className="min-h-[48px] w-full rounded-xl border border-slate-200 bg-white px-4 text-[16px] text-[#071324] transition-colors outline-none focus:border-[#0066FF]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold tracking-wider text-[#071324] uppercase">
                    Instagram Username or Profile Link{" "}
                    <span className="text-[#0066FF]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={instagramHandle}
                    onChange={(e) => setInstagramHandle(e.target.value)}
                    placeholder="@yourbrand or https://instagram.com/yourbrand"
                    className="min-h-[48px] w-full rounded-xl border border-slate-200 bg-white px-4 text-[16px] text-[#071324] transition-colors outline-none focus:border-[#0066FF]"
                  />
                </div>
              </div>
            )}

            {selectedProduct === "google-review" && (
              <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-4 sm:p-5">
                <label className="mb-1.5 block text-xs font-bold tracking-wider text-slate-600 uppercase">
                  Google Maps / Review Link (Optional — Recommended)
                </label>
                <input
                  type="text"
                  inputMode="url"
                  value={googleMapsLink}
                  onChange={(e) => setGoogleMapsLink(e.target.value)}
                  placeholder="https://maps.app.goo.gl/... or Google Business name"
                  className="min-h-[48px] w-full rounded-xl border border-slate-200 bg-white px-4 text-[16px] text-[#071324] transition-colors outline-none focus:border-[#0066FF]"
                />
              </div>
            )}

            {selectedProduct === "custom" && (
              <div className="rounded-2xl border border-[#0066FF]/20 bg-[#EEF4FC]/70 p-4 sm:p-5">
                <label className="mb-1.5 block text-xs font-bold tracking-wider text-[#071324] uppercase">
                  Custom Requirements <span className="text-[#0066FF]">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  value={customRequirements}
                  onChange={(e) => setCustomRequirements(e.target.value)}
                  placeholder="Preferred size, shape, material (acrylic/wood/metal), finish, or any special links"
                  className="w-full resize-y rounded-xl border border-slate-200 bg-white p-4 text-[16px] text-[#071324] transition-colors outline-none focus:border-[#0066FF]"
                />
              </div>
            )}

            {/* Company Logo Upload (Optional) */}
            <div>
              <label className="mb-1.5 block text-xs font-bold tracking-wider text-slate-600 uppercase">
                Company Logo Upload (Optional)
              </label>

              {logoPreview && logoFile ? (
                <div className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4">
                  <div className="flex min-w-0 items-center gap-3.5">
                    <img
                      src={logoPreview}
                      alt={`Uploaded company logo preview for ${companyName || "Tapto stand"}`}
                      className="h-14 w-14 shrink-0 rounded-xl border border-slate-200 bg-white object-contain p-1"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#071324]">
                        {logoFile.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {(logoFile.size / 1024).toFixed(0)} KB • Ready to attach
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={clearLogo}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition-colors hover:bg-red-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              ) : (
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    handleFilePick(e.dataTransfer.files?.[0]);
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  className={`cursor-pointer rounded-2xl border-2 border-dashed p-6 text-center transition-colors ${
                    isDragging
                      ? "border-[#0066FF] bg-[#EEF4FC]"
                      : "border-slate-200 bg-[#F8FAFC] hover:border-[#0066FF]/50"
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    onChange={(e) => handleFilePick(e.target.files?.[0])}
                    className="hidden"
                  />
                  <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#0066FF]">
                    <ImagePlus className="h-5 w-5" />
                  </div>
                  <p className="mt-2.5 text-sm font-semibold text-[#071324]">
                    Tap to upload or drag &amp; drop your logo
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Optional — we&apos;ll print your brand logo on the stand if
                    uploaded. (PNG, JPG, WebP or SVG, max 5 MB)
                  </p>
                </div>
              )}
            </div>

            {/* Additional Notes */}
            <div>
              <label className="mb-1.5 block text-xs font-bold tracking-wider text-slate-600 uppercase">
                Additional Notes (Optional)
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Delivery address in Bengaluru/India, preferred colour accent, or branding instructions"
                className="w-full resize-y rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 text-[16px] text-[#071324] transition-colors outline-none focus:border-[#0066FF] focus:bg-white"
              />
            </div>

            {errorMsg && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs font-medium text-red-700 sm:text-sm">
                {errorMsg}
              </div>
            )}

            <motion.button
              type="submit"
              whileTap={{ scale: 0.97 }}
              disabled={isSubmitting}
              className="inline-flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#0066FF] text-base font-bold text-white shadow-lg shadow-[#0066FF]/25 transition-colors hover:bg-[#0052CC] disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Preparing Order...
                </>
              ) : (
                <>
                  Place Order on WhatsApp
                  <ArrowRight className="h-5 w-5" />
                </>
              )}
            </motion.button>

            {submittedUrl && (
              <div className="flex flex-col justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 sm:flex-row sm:items-center sm:p-5">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  <div>
                    <p className="text-sm font-bold text-[#071324]">
                      WhatsApp order summary ready!
                    </p>
                    <p className="mt-0.5 text-xs text-slate-600">
                      If WhatsApp did not open automatically, click the button to
                      send your order.
                    </p>
                  </div>
                </div>
                <a
                  href={submittedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#071324] px-4 py-2.5 text-xs font-bold text-white"
                >
                  Open WhatsApp
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            )}
          </div>
        </motion.form>
      </div>
    </div>
  );
}

export default function OrderBuilder() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F4F7FB] py-20">
          <Loader2 className="h-7 w-7 animate-spin text-[#0066FF]" />
        </div>
      }
    >
      <OrderBuilderInner />
    </Suspense>
  );
}
