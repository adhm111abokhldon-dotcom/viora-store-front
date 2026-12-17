import "server-only";
import { cache } from "react";
import { Product, cents } from "./catalog";
const base =
  process.env.VIORA_API_URL?.replace(/\/$/, "") ??
  "https://viora-store-backend.onrender.com/api";
function parse(p: Product): Product {
  if (
    !p.slug ||
    !p.name ||
    typeof p.isAvailable !== "boolean" ||
    p.defaultSalePrice == null ||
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
    brand,
    defaultSalePrice,
    isAvailable,
    size,
    sizeUnit,
    shortDescription,
    description,
    benefits,
    ingredients,
    howToUse,
    createdAt,
    images: (p.images ?? []).filter((url) => url.startsWith("https://")),
  };
}
async function request(slug?: string) {
  const res = await fetch(
    base +
      "/products/storefront" +
      (slug ? "/" + encodeURIComponent(slug) : ""),
    { cache: "no-store", signal: AbortSignal.timeout(60000) },
  );
  if (slug && res.status === 404) return null;
  if (!res.ok) throw Error("Catalog unavailable");
  return res.json();
}
export const list = cache(async (): Promise<Product[]> =>
  (await request()).map(parse),
);
export const detail = cache(async (slug: string) => {
  const item = await request(slug);
  return item === null ? null : parse(item);
});
