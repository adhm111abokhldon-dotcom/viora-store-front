export type Product = {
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
export const cents = (p: Product) =>
  Math.round(Number(p.defaultSalePrice) * 100);
export const usd = (n: number) => "$" + (n / 100).toFixed(2);
export const brandSlug = (s: string) =>
  encodeURIComponent(s.trim().toLowerCase().replace(/\s+/g, "-"));
export const productUrl = (p: Product) =>
  "/products/" + encodeURIComponent(p.slug);
export type Settings = { phone: string; instagram: string; facebook: string };
