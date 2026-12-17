import { Product } from "./catalog";

// Add reviewed storefront slugs only. Missing or archived entries are ignored.
export const concerns = ["acne", "spots", "aging", "water", "glow"] as const;
export type Concern = (typeof concerns)[number];
const curated: Record<Concern | "bundles", readonly string[]> = {
  acne: [],
  spots: [],
  aging: [],
  water: [],
  glow: [],
  bundles: [],
};
export function inGroup(p: Product, group: string) {
  return (
    Object.hasOwn(curated, group) &&
    curated[group as keyof typeof curated].includes(p.slug)
  );
}
export function merchandise(items: Product[]) {
  const bundles = items.filter((p) => inGroup(p, "bundles"));
  const available = items.filter((p) => p.isAvailable && !bundles.includes(p));
  const dated = available
    .filter((p) => Number.isFinite(Date.parse(p.createdAt)))
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  const latest = dated.slice(0, Math.min(4, Math.max(0, available.length - 4)));
  const candidates = available.filter((p) => !latest.includes(p));
  const different = candidates.filter(
    (p, i) => candidates.findIndex((x) => x.brand === p.brand) === i,
  );
  const picks = [
    ...different,
    ...candidates.filter((p) => !different.includes(p)),
  ].slice(0, 4);
  const brands = Array.from(
    new Set(items.map((p) => p.brand).filter((x): x is string => !!x?.trim())),
  ).sort();
  const active = concerns.filter((c) => items.some((p) => inGroup(p, c)));
  return { brands, picks, latest, bundles, active };
}
