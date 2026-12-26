import { z } from "zod";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB strict limit

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export type AllowedImageMime = (typeof ALLOWED_IMAGE_MIME_TYPES)[number];

export function normalizeImageMime(mime: string): AllowedImageMime | null {
  const lower = mime.toLowerCase().trim();
  if (lower === "image/jpg" || lower === "image/jpeg") return "image/jpeg";
  if (lower === "image/png") return "image/png";
  if (lower === "image/webp") return "image/webp";
  return null;
}

/**
 * Verifies magic bytes on the decoded binary buffer so disguised HTML/SVG/scripts
 * cannot bypass Content-Type checks.
 */
export function verifyImageMagicBytes(
  buffer: Buffer,
  expectedMime: AllowedImageMime
): boolean {
  if (buffer.length < 12 || buffer.length > MAX_IMAGE_BYTES) return false;

  if (expectedMime === "image/png") {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    );
  }

  if (expectedMime === "image/jpeg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }

  if (expectedMime === "image/webp") {
    return (
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }

  return false;
}

export const clientCategorySchema = z.enum([
  "Cafes & Restaurants",
  "Salons & Studios",
  "Retail & Auto",
]);

export function isAllowedImageInput(value: string): boolean {
  if (value.startsWith("data:")) {
    const match = value.match(
      /^data:(image\/(jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=]+)$/i
    );
    if (!match) return false;
    const approxBytes = Math.ceil((match[3].length * 3) / 4);
    return approxBytes <= MAX_IMAGE_BYTES;
  }

  if (value.startsWith("/assets/")) {
    return !value.includes("..") && /^\/assets\/[a-zA-Z0-9._\-/]+$/.test(value);
  }

  try {
    const parsed = new URL(value);
    if (parsed.protocol !== "https:") return false;
    return (
      parsed.hostname.endsWith(".supabase.co") ||
      parsed.hostname === "tapto.co.in"
    );
  } catch {
    return false;
  }
}

export const clientImageSourceSchema = z
  .string()
  .trim()
  .min(1)
  .max(7_500_000)
  .refine(isAllowedImageInput, {
    message:
      "Image must be a valid PNG, JPEG, or WebP upload (max 5 MB) or trusted asset URL.",
  });

export const createClientJsonSchema = z.object({
  companyName: z.string().trim().min(1).max(120).optional(),
  clientName: z.string().trim().min(1).max(120).optional(),
  category: clientCategorySchema,
  productGiven: z.string().trim().min(1).max(160).optional(),
  productType: z.string().trim().min(1).max(160).optional(),
  imageData: clientImageSourceSchema.optional(),
  imagesData: z.array(clientImageSourceSchema).min(1).max(10).optional(),
});

export const updateClientSchema = z.object({
  id: z.string().trim().min(1).max(100).optional(),
  originalName: z.string().trim().min(1).max(120).optional(),
  companyName: z.string().trim().min(1).max(120).optional(),
  clientName: z.string().trim().min(1).max(120).optional(),
  category: clientCategorySchema,
  productGiven: z.string().trim().min(1).max(160).optional(),
  productType: z.string().trim().min(1).max(160).optional(),
  image: clientImageSourceSchema.optional(),
  images: z.array(clientImageSourceSchema).min(1).max(12).optional(),
});

export const reorderClientsSchema = z.object({
  clients: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(100),
        companyName: z.string().trim().min(1).max(120),
      })
    )
    .min(1)
    .max(250),
});

export const clientIdSchema = z
  .string()
  .trim()
  .min(1)
  .max(100)
  .regex(/^[a-zA-Z0-9_-]+$/, "Invalid client identifier.");

export const adminLoginSchema = z.union([
  z.object({
    email: z.string().trim().email().max(160),
    password: z.string().min(6).max(200),
  }),
  z.object({
    passcode: z.string().min(1).max(200),
  }),
]);

export const contactEnquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(100),
  businessName: z.string().trim().max(120).optional().or(z.literal("")),
  phone: z
    .string()
    .trim()
    .min(7, "Please enter a valid phone or WhatsApp number.")
    .max(24)
    .regex(/^[+0-9\s()-]{7,24}$/, "Please enter a valid phone number."),
  message: z.string().trim().min(3, "Please enter your enquiry.").max(1500),
});

export const standOrderSchema = z.object({
  productId: z.enum(["google-review", "payment", "duo", "custom"]),
  productName: z.string().trim().min(2).max(160),
  name: z.string().trim().min(2, "Please enter your name.").max(100),
  companyName: z
    .string()
    .trim()
    .min(1, "Please enter your business name.")
    .max(120),
  phone: z
    .string()
    .trim()
    .min(7, "Please enter a valid phone or WhatsApp number.")
    .max(24)
    .regex(/^[+0-9\s()-]{7,24}$/, "Please enter a valid phone number."),
  quantity: z.coerce.number().int().min(1).max(5000),
  upiId: z.string().trim().max(120).optional().or(z.literal("")),
  googleMapsLink: z.string().trim().max(500).optional().or(z.literal("")),
  instagramHandle: z.string().trim().max(120).optional().or(z.literal("")),
  customRequirements: z.string().trim().max(1500).optional().or(z.literal("")),
  logoUrl: z
    .string()
    .trim()
    .max(500)
    .refine(
      (val) =>
        val === "" ||
        (() => {
          try {
            const u = new URL(val);
            return u.protocol === "https:" && u.hostname.endsWith(".supabase.co");
          } catch {
            return false;
          }
        })(),
      "Invalid logo URL."
    )
    .optional()
    .or(z.literal("")),
  notes: z.string().trim().max(1000).optional().or(z.literal("")),
});
