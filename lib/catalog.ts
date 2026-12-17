export const categories = [
  "serum",
  "cream",
  "cleanser",
  "toner",
  "eye-care",
  "mask",
  "sunscreen",
  "mist",
  "exfoliant",
  "ampoule",
  "bundle",
  "other",
] as const;
export const concerns = [
  "acne-pores",
  "pigmentation",
  "anti-aging",
  "hydration",
  "glow",
] as const;
export type Category = (typeof categories)[number];
export type Concern = (typeof concerns)[number];
export type Product = {
  productNumber?: string | null;
  updatedAt?: string | null;
  category: Category | null;
  skinConcerns: Concern[];
  isFeatured: boolean;
  isBestSeller: boolean;
  sortOrder: number | null;
  seoTitle: string | null;
  seoDescription: string | null;
  id: number;
  slug: string;
  name: string;
  brand: string | null;
  defaultSalePrice: string | number;
  isAvailable: boolean;
  images: string[];
  size: string | number | null;
  sizeUnit: string | null;
  shortDescription: string | null;
  description: string | null;
  benefits: string | null;
  ingredients: string | null;
  howToUse: string | null;
  createdAt: string;
};
export const cents = (p: Pick<Product, "defaultSalePrice">) =>
  Math.round(Number(p.defaultSalePrice) * 100);
export const usd = (n: number) => "$" + (n / 100).toFixed(2);
export const brandSlug = (s: string) =>
  encodeURIComponent(s.trim().toLowerCase().replace(/\s+/g, "-"));
export const productUrl = (p: Product) =>
  "/products/" + encodeURIComponent(p.slug);
export type Settings = { phone: string; instagram: string; facebook: string };
