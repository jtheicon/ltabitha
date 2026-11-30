/**
 * DEVELOPMENT SAMPLE DATA ONLY.
 *
 * The six designs mirror the content currently hard-coded in
 * src/components/App.tsx. People, bookings and posts are fictional. Photos are
 * the existing Unsplash placeholders.
 */

const unsplash = (id: string, width = 1200) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;

const photos = {
  rose: unsplash("photo-1730356231519-263178a1ee39", 1400),
  ivory: unsplash("photo-1616639943825-e0fbad20a3d3"),
  black: unsplash("photo-1704137825256-21c08c0b5890"),
  green: unsplash("photo-1785354745594-c205b95004e2"),
  blue: unsplash("photo-1727293375491-f683bfcbe6ee"),
  midnight: unsplash("photo-1727293375476-5daaf1c9e80b"),
};

/** Password for every sample account. Development only. */
export const DEV_PASSWORD = "tabitha-dev-password";

export const sampleStaff = [
  { email: "owner@lovetabitha.test", displayName: "Tabitha (Owner)", role: "owner" },
  { email: "staff@lovetabitha.test", displayName: "Studio Staff", role: "staff" },
  { email: "editor@lovetabitha.test", displayName: "Content Editor", role: "editor" },
] as const;

type SizeCode = "small" | "medium" | "large";

type SampleUnit = {
  sku: string;
  size: SizeCode;
  bust: [number, number];
  waist: [number, number];
  length: number;
  acquiredOn: string;
  costPesos: number;
};

type SampleDesign = {
  slug: string;
  code: string;
  name: string;
  color: string;
  feePesos: number;
  photo: string;
  focalPoint?: string;
  description: string;
  occasions: string[];
  units: SampleUnit[];
};

export const sampleDesigns: SampleDesign[] = [
  {
    slug: "elliana",
    code: "LT-001",
    name: "Elliana",
    color: "Ivory",
    feePesos: 2800,
    photo: photos.ivory,
    description:
      "A fluid satin silhouette with a softly draped neckline, made for candlelit dinners and intimate celebrations.",
    occasions: ["wedding-guest", "photoshoot", "birthday"],
    units: [
      { sku: "LT-001-S-01", size: "small", bust: [32, 34], waist: [25, 27], length: 57, acquiredOn: "2026-03-02", costPesos: 9500 },
      { sku: "LT-001-S-02", size: "small", bust: [32, 34], waist: [25, 27], length: 57, acquiredOn: "2026-06-15", costPesos: 9500 },
      { sku: "LT-001-M-01", size: "medium", bust: [34, 36], waist: [27, 29], length: 58, acquiredOn: "2026-06-15", costPesos: 9800 },
    ],
  },
  {
    slug: "phyllis",
    code: "LT-002",
    name: "Phyllis",
    color: "Rouge",
    feePesos: 3500,
    photo: photos.rose,
    focalPoint: "center 30%",
    description:
      "A romantic full-skirted statement gown with an elegant strapless line and graceful, storybook movement.",
    occasions: ["debut", "gala", "birthday"],
    units: [
      { sku: "LT-002-M-01", size: "medium", bust: [34, 36], waist: [27, 29], length: 59, acquiredOn: "2026-03-02", costPesos: 14000 },
    ],
  },
  {
    slug: "tabitha",
    code: "LT-003",
    name: "Tabitha",
    color: "Black",
    feePesos: 3200,
    photo: photos.black,
    description:
      "Delicate lace and a timeless column shape come together in a quietly dramatic evening silhouette.",
    occasions: ["prom", "gala", "photoshoot"],
    units: [
      { sku: "LT-003-S-01", size: "small", bust: [32, 34], waist: [24, 26], length: 58, acquiredOn: "2026-03-02", costPesos: 11000 },
    ],
  },
  {
    slug: "aurelia",
    code: "LT-004",
    name: "Aurelia",
    color: "Sage",
    feePesos: 2900,
    photo: photos.green,
    description:
      "A refined sage gown with sculptural draping, designed to feel effortless from ceremony to last dance.",
    occasions: ["wedding-guest", "photoshoot", "birthday"],
    units: [
      { sku: "LT-004-L-01", size: "large", bust: [37, 39], waist: [30, 32], length: 60, acquiredOn: "2026-04-20", costPesos: 9900 },
    ],
  },
  {
    slug: "celestine",
    code: "LT-005",
    name: "Celestine",
    color: "Powder Blue",
    feePesos: 3000,
    photo: photos.blue,
    description:
      "A modern romantic shape in powder blue, balancing a clean neckline with soft, feminine volume.",
    occasions: ["prom", "debut", "wedding-guest"],
    units: [
      { sku: "LT-005-M-01", size: "medium", bust: [34, 36], waist: [27, 29], length: 58, acquiredOn: "2026-04-20", costPesos: 10500 },
    ],
  },
  {
    slug: "margaux",
    code: "LT-006",
    name: "Margaux",
    color: "Midnight",
    feePesos: 3300,
    photo: photos.midnight,
    description:
      "An after-dark gown with an elegant open line and liquid movement for a beautifully poised entrance.",
    occasions: ["gala", "prom", "birthday"],
    units: [
      { sku: "LT-006-L-01", size: "large", bust: [37, 39], waist: [30, 32], length: 59, acquiredOn: "2026-04-20", costPesos: 12000 },
    ],
  },
];

export const sampleBlogCategories = [
  { slug: "styling-tips", name: "Styling Tips", description: "How to wear, accessorise and feel your best." },
  { slug: "behind-the-seams", name: "Behind the Seams", description: "Stories from the atelier." },
  { slug: "care-guide", name: "Care Guide", description: "Looking after a rented gown." },
];
