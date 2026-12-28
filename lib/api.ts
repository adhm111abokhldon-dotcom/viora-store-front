import "server-only";
import { cache } from "react";
import type { Lang } from "./copy";
import { Product, cents, regularCents, discount, concerns } from "./catalog";
const base =
  process.env.VIORA_API_URL?.replace(/\/$/, "") ??
  "https://viora-store-backend.onrender.com/api";
type PublicProduct = Pick<
  Product,
  | "id"
  | "name"
  | "slug"
  | "isAvailable"
  | "defaultSalePrice"
  | "effectiveSalePrice"
> &
  Partial<{ [K in keyof Product]: Product[K] | null }>;
function parse(p: PublicProduct): Product {
  if (
    !p.slug ||
    !p.name ||
    typeof p.isAvailable !== "boolean" ||
    p.defaultSalePrice == null ||
    !Number.isSafeInteger(regularCents(p)) ||
    regularCents(p) < 0 ||
    typeof p.effectiveSalePrice !== "number" ||
    !Number.isSafeInteger(cents(p)) ||
    cents(p) < 0
  )
    throw Error("Invalid product");
  const {
    id,
    slug,
    name,
    brand,
    defaultSalePrice,
    effectiveSalePrice,
    isAvailable,
    size,
    sizeUnit,
    shortDescription,
    description,
    benefits,
    ingredients,
    howToUse,
    createdAt,
  } = p;
  return {
    id,
    slug,
    name,
    brand: brand ?? null,
    discountPercentage: discount(p.discountPercentage),
    defaultSalePrice,
    effectiveSalePrice,
    isAvailable,
    size: size ?? null,
    sizeUnit: sizeUnit ?? null,
    shortDescription: shortDescription ?? null,
    description: description ?? null,
    benefits: benefits ?? null,
    ingredients: ingredients ?? null,
    howToUse: howToUse ?? null,
    createdAt: createdAt ?? "",
    productNumber: p.productNumber,
    updatedAt: p.updatedAt,
    category:
      typeof p.category === "string" &&
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.category) &&
      p.category.length <= 32
        ? p.category
        : null,
    skinConcerns: concerns.filter(
      (c) => Array.isArray(p.skinConcerns) && p.skinConcerns.includes(c),
    ),
    isFeatured: p.isFeatured === true,
    isBestSeller: p.isBestSeller === true,
    sortOrder: p.sortOrder ?? null,
    seoTitle: p.seoTitle?.trim() || null,
    seoDescription: p.seoDescription?.trim() || null,
    images: (p.images ?? []).filter((url) => url.startsWith("https://")),
  };
}
class TemporaryCatalogError extends Error {}

async function request(lang: Lang, slug?: string) {
  const url =
    base +
    "/products/storefront" +
    (slug ? "/" + encodeURIComponent(slug) : "") +
    "?lang=" +
    lang;
  // Keep each server render short. The browser handles the cold-start wait.
  const signal = AbortSignal.timeout(4000);
  try {
    const res = await fetch(url, { cache: "no-store", signal });
    if (slug && res.status === 404) return null;
    if (res.status === 408 || res.status === 429 || res.status >= 500)
      throw new TemporaryCatalogError();
    if (!res.ok) throw Error("Catalog unavailable");
    return await res.json();
  } catch (error) {
    if (signal.aborted || error instanceof TypeError)
      throw new TemporaryCatalogError();
    throw error;
  }
}

export const list = cache(async (lang: Lang) => {
  try {
    const items: Product[] = (await request(lang)).map(parse);
    return { items, retryable: false };
  } catch (error) {
    return { items: null, retryable: error instanceof TemporaryCatalogError };
  }
});
export const detail = cache(async (lang: Lang, slug: string) => {
  try {
    const item = await request(lang, slug);
    return { product: item === null ? null : parse(item), retryable: false };
  } catch (error) {
    return {
      product: undefined,
      retryable: error instanceof TemporaryCatalogError,
    };
  }
});
