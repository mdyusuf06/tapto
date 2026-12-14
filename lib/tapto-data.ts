export type StandViewPreset = "front" | "side" | "back";

export type StandModeId = "google-review" | "payment" | "dual";

export interface FlagshipStand {
  id: StandModeId;
  name: string;
  shortName: string;
  badge?: string;
  badgeVariant?: "best-selling" | "newly-launched";
  tagline: string;
  description: string;
  dimensions: string;
  texturePath: string;
  cardImage: string;
  orderValue: string;
}

export type ClientCategory =
  | "All"
  | "Cafes & Restaurants"
  | "Salons & Studios"
  | "Retail & Auto";

export type ProductGivenOption =
  | "Tapto's Google Review Stand"
  | "Tapto's Payment Stand"
  | "Tapto Duo (Google Review + Instagram)"
  | "Tapto Custom (Bespoke Shape / Acrylic Card / Menu Stand)";

export interface ClientDeployment {
  id: string;
  companyName: string;
  category: Exclude<ClientCategory, "All">;
  productGiven: string;
  image: string;
  images?: string[];
  createdAt?: string;
}

export const FLAGSHIP_STANDS: FlagshipStand[] = [
  {
    id: "google-review",
    name: "Tapto's Google Review Stand",
    shortName: "Google Review Stand",
    badge: "Best Selling",
    badgeVariant: "best-selling",
    tagline: "Embedded NTAG215 NFC + instant QR review prompt.",
    description:
      "Turn happy walk-in customers into 5-star Google reviews in seconds. Powered by an embedded NTAG215 NFC chip and instant QR backup that opens your direct Google review prompt the moment a phone taps the stand.",
    dimensions: '6" H × 4" W • L-Bend Acrylic',
    texturePath: "/assets/google-review-front.png",
    cardImage: "/assets/google-review-3d.png",
    orderValue: "Tapto's Google Review Stand",
  },
  {
    id: "payment",
    name: "Tapto's Payment Stand",
    shortName: "Tapto's Payment Stand",
    badge: "Newly Launched",
    badgeVariant: "newly-launched",
    tagline: "Built-in NFC tap + dynamic UPI QR stand.",
    description:
      "Built-in NFC tap technology paired with a high-contrast dynamic UPI QR code. Customers simply tap their smartphone or scan once to pay instantly via Google Pay, PhonePe, Paytm, or any UPI app—zero app downloads, zero battery needed, and zero monthly fees.",
    dimensions: '6" H × 4" W • L-Bend Acrylic',
    texturePath: "/assets/stand-payment-clean.png",
    cardImage: "/assets/stand-payment-3d.png",
    orderValue: "Tapto's Payment Stand",
  },
  {
    id: "dual",
    name: "Tapto Duo (Google Review + Instagram)",
    shortName: "Tapto Duo",
    badge: "Best Selling",
    badgeVariant: "best-selling",
    tagline: "Dual-action NFC and QR counter stand.",
    description:
      "Dual-action NFC and QR counter stand engineered to grow your business on two fronts at once—let guests tap or scan to leave a 5-star Google review and follow your Instagram page from a single 6×4 inch acrylic standee.",
    dimensions: '6" H × 4" W • L-Bend Acrylic',
    texturePath: "/assets/stand-dual-clean.png",
    cardImage: "/assets/stand-duo-3d.png",
    orderValue: "Tapto Duo (Google Review + Instagram)",
  },
];

export const CUSTOM_GALLERY_IMAGES = [
  {
    src: "/assets/tapto-custom-play-cutout.jpg",
    alt: "Custom die-cut acrylic NFC brand standee",
  },
  {
    src: "/assets/tapto-custom-nirantaram.jpg",
    alt: "Custom metallic restaurant table ordering NFC plates",
  },
  {
    src: "/assets/tapto-custom-play-card.jpg",
    alt: "Custom branded NFC smart business card",
  },
  {
    src: "/assets/tapto-custom-sitara.jpg",
    alt: "Custom clear acrylic glass NFC hospitality standees",
  },
] as const;

export const CLIENT_CATEGORIES: ClientCategory[] = [
  "All",
  "Cafes & Restaurants",
  "Salons & Studios",
  "Retail & Auto",
];

export const PRODUCT_GIVEN_OPTIONS: ProductGivenOption[] = [
  "Tapto's Google Review Stand",
  "Tapto's Payment Stand",
  "Tapto Duo (Google Review + Instagram)",
  "Tapto Custom (Bespoke Shape / Acrylic Card / Menu Stand)",
];

export const DEFAULT_CLIENTS: ClientDeployment[] = [
  {
    id: "play-salon-indiranagar",
    companyName: "Play Salon Indiranagar",
    category: "Salons & Studios",
    productGiven: "Tapto Custom + Tapto Duo (Google Review + Instagram)",
    image: "/assets/clients/client-1.jpeg",
  },
  {
    id: "toni-guy-jayanagar",
    companyName: "Toni & Guy Essensuals Jayanagar",
    category: "Salons & Studios",
    productGiven: "Tapto Duo (Google Review + Instagram)",
    image: "/assets/clients/client-2.jpeg",
  },
  {
    id: "the-bloom-cafe",
    companyName: "THE BLOOM - Cafe & Patisserie",
    category: "Cafes & Restaurants",
    productGiven: "Tapto Duo (Google Review + Instagram)",
    image: "/assets/clients/client-3.jpeg",
  },
  {
    id: "manah-cafe-pilates",
    companyName: "Manah Cafe & Pilates",
    category: "Cafes & Restaurants",
    productGiven: "Tapto's Google Review Stand",
    image: "/assets/clients/client-4.jpeg",
  },
  {
    id: "autocorsa",
    companyName: "Autocorsa",
    category: "Retail & Auto",
    productGiven: "Tapto Custom (Bespoke Shape / Acrylic Card / Menu Stand)",
    image: "/assets/clients/client-5.jpeg",
  },
  {
    id: "beanlore",
    companyName: "Beanlore",
    category: "Cafes & Restaurants",
    productGiven: "Tapto Duo (Google Review + Instagram)",
    image: "/assets/clients/client-6.jpeg",
  },
  {
    id: "the-baked-bean-cafe",
    companyName: "The Baked Bean Cafe",
    category: "Cafes & Restaurants",
    productGiven: "Tapto's Google Review Stand",
    image: "/assets/clients/client-6.jpeg",
  },
  {
    id: "ikoi-tokyo",
    companyName: "IKOI",
    category: "Cafes & Restaurants",
    productGiven: "Tapto's Google Review Stand",
    image: "/assets/clients/ikoi-stand.jpeg",
  },
  {
    id: "kora-blr",
    companyName: "KORA.BLR",
    category: "Cafes & Restaurants",
    productGiven: "Tapto Custom (Bespoke Shape / Acrylic Card / Menu Stand)",
    image: "/assets/clients/kora-card.jpeg",
  },
  {
    id: "house-of-kubide",
    companyName: "House of Kubide",
    category: "Cafes & Restaurants",
    productGiven: "Tapto's Google Review Stand",
    image: "/assets/clients/client-7.jpeg",
  },
  {
    id: "dayal-ben",
    companyName: "Dayal Ben",
    category: "Retail & Auto",
    productGiven: "Tapto Custom (Bespoke Shape / Acrylic Card / Menu Stand)",
    image: "/assets/clients/kora-stands.jpeg",
  },
];

export const ORDER_PRODUCT_OPTIONS = [
  "Tapto's Google Review Stand",
  "Tapto's Payment Stand",
  "Tapto Duo (Google Review + Instagram)",
  "Tapto Custom (Bespoke Shape / Acrylic Card / Menu Stand)",
] as const;
