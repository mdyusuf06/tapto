"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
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
    shortDesc: "6\" × 4\" L-bend acrylic stand with NFC tap + instant QR.",
    badge: "Best Selling",
    badgeVariant: "gold",
    image: "/assets/google-review-3d.png",
  },
  {
    id: "payment",
    name: "Tapto's Payment Stand",
    shortDesc: "6\" × 4\" NFC + dynamic UPI QR stand for instant checkout.",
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

function OrderBuilder() {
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
    <div className="bg-[#F4F7FB] min-h-screen py-10 sm:py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-12">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-slate-200 text-[11px] font-bold tracking-wider uppercase text-[#0066FF]">
            TAPTO ORDER BUILDER • BENGALURU
          </span>
          <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight text-[#071324]">
            Configure Your Smart Stand
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-600">
            Select your stand model below, fill in your counter details, and
            send your order directly to our Bengaluru production team on
            WhatsApp.
          </p>
        </div>

        {/* Step 1: Product Selector Cards */}
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 px-1">
            1. Choose Your Product
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {ORDER_PRODUCTS.map((item) => {
              const isSelected = selectedProduct === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setProductOverride({ param: productParam, value: item.id });
                    setErrorMsg(null);
                  }}
                  className={`relative text-left rounded-2xl p-4 transition-all border flex flex-col justify-between ${
                    isSelected
                      ? "bg-white border-[#0066FF] ring-2 ring-[#0066FF]/20 shadow-[0_14px_30px_-10px_rgba(0,102,255,0.2)]"
                      : "bg-white border-slate-200/90 hover:border-slate-300"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="w-12 h-12 rounded-xl bg-[#F8FAFC] border border-slate-100 flex items-center justify-center overflow-hidden p-1.5 shrink-0">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      {item.badge ? (
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            item.badgeVariant === "blue"
                              ? "bg-[#0066FF] text-white"
                              : "bg-amber-500/15 text-amber-800 border border-amber-400/40"
                          }`}
                        >
                          {item.badgeVariant === "blue" ? (
                            <Sparkles className="w-2.5 h-2.5" />
                          ) : (
                            <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-600" />
                          )}
                          {item.badge}
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#071324] text-white">
                          Bespoke
                        </span>
                      )}
                    </div>
                    <h2 className="text-sm font-bold text-[#071324] leading-snug">
                      {item.name}
                    </h2>
                    <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                      {item.shortDesc}
                    </p>
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between">
                    <span
                      className={`text-[11px] font-bold ${
                        isSelected ? "text-[#0066FF]" : "text-slate-400"
                      }`}
                    >
                      {isSelected ? "Selected" : "Select model"}
                    </span>
                    <span
                      className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                        isSelected
                          ? "border-[#0066FF] bg-[#0066FF]"
                          : "border-slate-300 bg-white"
                      }`}
                    >
                      {isSelected && (
                        <span className="w-1.5 h-1.5 rounded-full bg-white" />
                      )}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Order Configuration Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-[28px] sm:rounded-[36px] border border-slate-200/80 shadow-[0_20px_40px_-15px_rgba(7,19,36,0.06)] p-6 sm:p-10"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-6 mb-6 border-b border-slate-100">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#0066FF]">
                2. Business & Stand Details
              </p>
              <h3 className="text-lg sm:text-xl font-extrabold text-[#071324] mt-1">
                {activeOption.name}
              </h3>
            </div>
            <a
              href="https://wa.me/916360370631"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#071324] bg-[#F4F7FB] hover:bg-slate-200/70 px-3.5 py-2 rounded-full transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#0066FF]" />
              Questions? +91 63603 70631
            </a>
          </div>

          <div className="space-y-5">
            {/* Core Required Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Your Name <span className="text-[#0066FF]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Rahul Sharma"
                  className="w-full min-h-[48px] px-4 rounded-xl bg-[#F8FAFC] border border-slate-200 text-[16px] text-[#071324] focus:border-[#0066FF] focus:bg-white outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Company / Business Name <span className="text-[#0066FF]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g., The Bloom Cafe"
                  className="w-full min-h-[48px] px-4 rounded-xl bg-[#F8FAFC] border border-slate-200 text-[16px] text-[#071324] focus:border-[#0066FF] focus:bg-white outline-none transition-colors"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Phone / WhatsApp Number <span className="text-[#0066FF]">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98XXX XXXXX"
                  className="w-full min-h-[48px] px-4 rounded-xl bg-[#F8FAFC] border border-slate-200 text-[16px] text-[#071324] focus:border-[#0066FF] focus:bg-white outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Quantity <span className="text-[#0066FF]">*</span>
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full min-h-[48px] px-4 rounded-xl bg-[#F8FAFC] border border-slate-200 text-[16px] text-[#071324] focus:border-[#0066FF] focus:bg-white outline-none transition-colors"
                />
              </div>
            </div>

            {/* Conditional Product-Specific Fields */}
            {selectedProduct === "payment" && (
              <div className="p-4 sm:p-5 rounded-2xl bg-[#EEF4FC]/70 border border-[#0066FF]/20">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#071324] mb-1.5">
                  UPI ID <span className="text-[#0066FF]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="yourbusiness@okaxis / yourname@ybl"
                  className="w-full min-h-[48px] px-4 rounded-xl bg-white border border-slate-200 text-[16px] text-[#071324] focus:border-[#0066FF] outline-none transition-colors"
                />
                <p className="mt-2 text-xs text-slate-600">
                  We&apos;ll encode your exact UPI ID into the QR code &amp; NFC
                  chip.
                </p>
              </div>
            )}

            {selectedProduct === "duo" && (
              <div className="p-4 sm:p-5 rounded-2xl bg-[#EEF4FC]/70 border border-[#0066FF]/20 space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#071324] mb-1.5">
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
                    className="w-full min-h-[48px] px-4 rounded-xl bg-white border border-slate-200 text-[16px] text-[#071324] focus:border-[#0066FF] outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#071324] mb-1.5">
                    Instagram Username or Profile Link{" "}
                    <span className="text-[#0066FF]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={instagramHandle}
                    onChange={(e) => setInstagramHandle(e.target.value)}
                    placeholder="@yourbrand or https://instagram.com/yourbrand"
                    className="w-full min-h-[48px] px-4 rounded-xl bg-white border border-slate-200 text-[16px] text-[#071324] focus:border-[#0066FF] outline-none transition-colors"
                  />
                </div>
              </div>
            )}

            {selectedProduct === "google-review" && (
              <div className="p-4 sm:p-5 rounded-2xl bg-[#F8FAFC] border border-slate-200/80">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Google Maps / Review Link (Optional — Recommended)
                </label>
                <input
                  type="text"
                  inputMode="url"
                  value={googleMapsLink}
                  onChange={(e) => setGoogleMapsLink(e.target.value)}
                  placeholder="https://maps.app.goo.gl/... or Google Business name"
                  className="w-full min-h-[48px] px-4 rounded-xl bg-white border border-slate-200 text-[16px] text-[#071324] focus:border-[#0066FF] outline-none transition-colors"
                />
              </div>
            )}

            {selectedProduct === "custom" && (
              <div className="p-4 sm:p-5 rounded-2xl bg-[#EEF4FC]/70 border border-[#0066FF]/20">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#071324] mb-1.5">
                  Custom Requirements <span className="text-[#0066FF]">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  value={customRequirements}
                  onChange={(e) => setCustomRequirements(e.target.value)}
                  placeholder="Preferred size, shape, material (acrylic/wood/metal), finish, or any special links"
                  className="w-full p-4 rounded-xl bg-white border border-slate-200 text-[16px] text-[#071324] focus:border-[#0066FF] outline-none transition-colors resize-y"
                />
              </div>
            )}

            {/* Company Logo Upload (Optional) */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Company Logo Upload (Optional)
              </label>

              {logoPreview && logoFile ? (
                <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <img
                      src={logoPreview}
                      alt="Uploaded brand logo preview"
                      className="w-14 h-14 rounded-xl object-contain bg-white border border-slate-200 p-1 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#071324] truncate">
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
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 transition-colors shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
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
                  <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center mx-auto text-[#0066FF]">
                    <ImagePlus className="w-5 h-5" />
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
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Additional Notes (Optional)
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Delivery address in Bengaluru/India, preferred colour accent, or branding instructions"
                className="w-full p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 text-[16px] text-[#071324] focus:border-[#0066FF] focus:bg-white outline-none transition-colors resize-y"
              />
            </div>

            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm font-medium text-red-700">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full min-h-[52px] rounded-2xl bg-[#0066FF] hover:bg-[#0052CC] disabled:opacity-60 text-white font-bold text-base shadow-lg shadow-[#0066FF]/25 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Preparing Order...
                </>
              ) : (
                <>
                  Place Order on WhatsApp
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>

            {submittedUrl && (
              <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-bold text-[#071324]">
                      WhatsApp order summary ready!
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      If WhatsApp did not open automatically, click the button to
                      send your order.
                    </p>
                  </div>
                </div>
                <a
                  href={submittedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#071324] text-white text-xs font-bold shrink-0"
                >
                  Open WhatsApp
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

export default function OrderPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F4F7FB] flex items-center justify-center py-20">
          <Loader2 className="w-7 h-7 animate-spin text-[#0066FF]" />
        </div>
      }
    >
      <OrderBuilder />
    </Suspense>
  );
}
