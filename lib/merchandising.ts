import { Product, concerns, categories, brandSlug } from "./catalog";
export function matches(p: Product, query: string) {
  return [p.name, p.brand, p.shortDescription, p.description, p.benefits]
    .join(" ")
    .toLowerCase()
    .includes(query.trim().toLowerCase());
}
export function newest(a: Product, b: Product) {
  return (
    (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0) ||
    b.id - a.id
  );
}
export function merchandise(items: Product[]) {
  // The API already applies sortOrder and tie breakers. Preserve that order.
  const groups = new Map<string, Product[]>();
  const names = new Map<string, string>();
  for (const p of items) {
    if (!p.brand?.trim()) continue;
    const slug = brandSlug(p.brand);
    const name = names.get(slug) ?? p.brand;
    names.set(slug, name);
    const group = groups.get(name) ?? [];
    group.push(p);
    groups.set(name, group);
  }
  const brands = [...groups.keys()].sort();
  const bundles = items.filter((p) => p.category === "bundle");
  const active = concerns.filter((c) =>
    items.some((p) => p.skinConcerns.includes(c)),
  );
  const present = new Set(
    items.flatMap((p) => (p.category ? [p.category] : [])),
  );
  const known = categories.filter((c) => present.delete(c));
  const types = [...known, ...Array.from(present).sort()];
  const latest = items
    .filter(
      (p) =>
        p.category !== "bundle" && Number.isFinite(Date.parse(p.createdAt)),
    )
    .sort(newest)
    .slice(0, 5);
  // Keep a product in at most two shelves, including flags that overlap.
  const shown = new Set([...latest, ...bundles]);
  const repeated = new Set<Product>();
  function take(group: Product[], limit: number) {
    const available = group.filter((p) => !repeated.has(p));
    const chosen = [
      ...available.filter((p) => !shown.has(p)),
      ...available.filter((p) => shown.has(p)),
    ].slice(0, limit);
    for (const p of chosen) {
      if (shown.has(p)) repeated.add(p);
      shown.add(p);
    }
    return chosen;
  }
  const sellers = items.filter((p) => p.isBestSeller);
  const featured = items.filter((p) => p.isFeatured);
  // Reserve a pick if the other two rows would exhaust every featured item.
  const reserved =
    sellers.length > 1 && featured.every((p) => shown.has(p) && p.isBestSeller)
      ? featured.at(-1)
      : undefined;
  const best = take(
    sellers.filter((p) => p !== reserved),
    8,
  );
  const picks = take(featured, 8);
  const shelves: { brand: string; products: Product[] }[] = [];
  // Give each eligible brand a row only if it adds at least two unseen products.
  for (const [brand, group] of groups) {
    if (shelves.length === 2) break;
    const eligible = group.filter((p) => !bundles.includes(p));
    const unseen = eligible.filter((p) => !shown.has(p));
    if (eligible.length < 3 || unseen.length < 2) continue;
    const products = take(
      unseen.length >= 3
        ? unseen
        : eligible.filter((p) => !shown.has(p) || !repeated.has(p)),
      5,
    );
    shelves.push({ brand, products });
  }
  const more = items.filter((p) => !shown.has(p)).slice(0, 10);
  return {
    brands,
    groups,
    picks,
    latest,
    bundles,
    active,
    types,
    shelves,
    best,
    more,
  };
}
export function relatedProducts(items: Product[], current: Product) {
  function rank(p: Product) {
    return (
      Number(!!current.brand && p.brand === current.brand) * 4 +
      Number(current.skinConcerns.some((c) => p.skinConcerns.includes(c))) * 2 +
      Number(!!current.category && p.category === current.category)
    );
  }
  return items
    .filter((p) => p.id !== current.id)
    .sort((a, b) => rank(b) - rank(a))
    .slice(0, 4);
}
