import type { Lang } from "./copy";
import { Product, cents, regularCents, discount, concerns } from "./catalog";
const base = (
  process.env.NEXT_PUBLIC_API_URL ??
  "https://viora-store-backend.onrender.com/api"
).replace(/\/+$/, "");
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

export class CatalogError extends Error {
  constructor(readonly status: number) {
    super("Catalog unavailable");
  }
}

export function catalog(
  lang: Lang,
  slug?: undefined,
  signal?: AbortSignal,
): Promise<Product[]>;
export function catalog(
  lang: Lang,
  slug: string,
  signal?: AbortSignal,
  origin?: string,
): Promise<Product>;
export async function catalog(
  lang: Lang,
  slug?: string,
  signal?: AbortSignal,
  origin = base,
) {
  if (slug && (slug === "." || slug === ".." || /[\\/]/.test(slug)))
    throw new CatalogError(404);
  const url =
    origin +
    "/products/storefront" +
    (slug ? "/" + encodeURIComponent(slug) : "") +
    "?lang=" +
    lang;
  const res = await fetch(url, {
    cache: "no-store",
    redirect: "error",
    signal,
  });
  if (!res.ok) throw new CatalogError(res.status);
  const data = await res.json();
  if (slug) return parse(data);
  if (!Array.isArray(data)) throw new Error("Invalid catalog");
  return data.map(parse);
}
