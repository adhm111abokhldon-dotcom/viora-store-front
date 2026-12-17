"use client";
import { createContext, useContext, useState, useEffect } from "react";
import { merchandise } from "@/lib/merchandising";
import { useMemo } from "react";
import { toast } from "sonner";
import { Product, Settings, cents } from "@/lib/catalog";
import { Lang, copy } from "@/lib/copy";
import { refreshCatalog } from "@/app/actions";
type Line = { id: number; slug: string; qty: number; price: number };
const key = "viora.cart.v1";
function read(): Line[] {
  try {
    const data = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(data)
      ? data.filter(
          (l) =>
            l &&
            typeof l.slug === "string" &&
            Number.isInteger(l.id) &&
            Number.isSafeInteger(l.qty) &&
            l.qty > 0,
        )
      : [];
  } catch {
    return [];
  }
}
export function useShopState(
  initial: Product[] | null,
  settings: Settings,
  lang: Lang,
) {
  const t = copy[lang];
  const [items, setItems] = useState(initial);
  const [lines, setLines] = useState<Line[]>([]);
  const [ready, setReady] = useState(false);
  const [drawer, open] = useState(false);
  const [busy, setBusy] = useState(false);
  const [warning, warn] = useState("");
  useEffect(() => {
    function sync() {
      setLines(read());
      setReady(true);
    }
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener("pageshow", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("pageshow", sync);
    };
  }, []);
  function save(next: Line[]) {
    setLines(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      toast.error(t.storage);
    }
  }
  function add(p: Product, qty: number) {
    if (!p.isAvailable || !items || !ready) return;
    const old = lines.find((l) => l.id === p.id);
    save(
      old
        ? lines.map((l) => (l === old ? { ...l, qty: l.qty + qty } : l))
        : [...lines, { id: p.id, slug: p.slug, qty, price: cents(p) }],
    );
    open(true);
    toast.success(t.saved);
  }
  function update(id: number, qty: number) {
    save(
      lines
        .map((l) => (l.id === id ? { ...l, qty } : l))
        .filter((l) => l.qty > 0),
    );
  }
  const rows = lines.map((l) => ({
    ...l,
    p: items?.find((p) => p.id === l.id),
  }));
  const changed = rows.some((l) => l.p && cents(l.p) !== l.price);
  const blocked = rows.some((l) => !l.p?.isAvailable);
  const total = rows.reduce(
    (n, l) => n + (l.p?.isAvailable ? cents(l.p) * l.qty : 0),
    0,
  );
  async function verify() {
    setBusy(true);
    warn("");
    const fresh = await refreshCatalog().catch(() => null);
    setBusy(false);
    if (!fresh) {
      warn(t.error);
      return false;
    }
    setItems(fresh);
    const stale = rows.some(({ id, p }) => {
      const q = fresh.find((x) => x.id === id);
      return (
        !p ||
        !q?.isAvailable ||
        cents(q) !== cents(p) ||
        q.name !== p.name ||
        q.slug !== p.slug
      );
    });
    if (stale) {
      warn(t.change);
      return false;
    }
    save(
      rows.map(({ id, qty, p }) => ({
        id,
        qty,
        slug: p!.slug,
        price: cents(p!),
      })),
    );
    return true;
  }
  const merch = useMemo(() => merchandise(items ?? []), [items]);
  return {
    merch,
    items,
    settings,
    lang,
    t,
    ready,
    drawer,
    open,
    busy,
    warning,
    add,
    update,
    rows,
    changed,
    blocked,
    total,
    verify,
  };
}
export const Shop = createContext<ReturnType<typeof useShopState> | null>(null);
export const useShop = () => useContext(Shop)!;
