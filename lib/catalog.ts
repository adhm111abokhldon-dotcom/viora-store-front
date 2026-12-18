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
  "acne-cleanser",
  "body-exfoliant",
  "lash-serum",
  "body-lotion",
  "other",
] as const;
export const concerns = [
  "acne-pores",
  "pigmentation",
  "anti-aging",
  "hydration",
  "glow",
] as const;
type KnownCategory = (typeof categories)[number];
export type Category = string;

export function categoryLabel(
  t: Record<KnownCategory, string>,
  slug: Category,
) {
  const known = categories.find((c) => c === slug);
  return known ? t[known] : slug.replaceAll("-", " ");
}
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
  discountPercentage?: number | null;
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
type Pricing = Pick<Product, "defaultSalePrice" | "discountPercentage">;
export function discount(value: unknown) {
  return typeof value === "number" &&
    Number.isInteger(value) &&
    value > 0 &&
    value <= 100
    ? value
    : null;
}
export const regularCents = (p: Pricing) =>
  Math.round(Number(p.defaultSalePrice) * 100);
export const cents = (p: Pricing) =>
  Math.round(
    (regularCents(p) * (100 - (discount(p.discountPercentage) ?? 0))) / 100,
  );
export const usd = (n: number) => "$" + (n / 100).toFixed(2);
export const brandSlug = (s: string) =>
  encodeURIComponent(s.trim().toLowerCase().replace(/\s+/g, "-"));
export const productUrl = (p: Product) =>
  "/products/" + encodeURIComponent(p.slug);
export type Settings = { phone: string; instagram: string; facebook: string };
