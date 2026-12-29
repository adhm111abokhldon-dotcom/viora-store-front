"use client";
import { createContext, useContext, useRef, useState, useEffect } from "react";
import { merchandise } from "@/lib/merchandising";
import { useMemo } from "react";
import { toast } from "sonner";
import { Product, Settings, cents } from "@/lib/catalog";
import { Lang, copy } from "@/lib/copy";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { listQuery, recovery, verifyPrices } from "@/lib/queries";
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
export function useShopState(settings: Settings, lang: Lang, home = false) {
  const t = copy[lang];
  const client = useQueryClient();
  const list = listQuery(lang);
  const catalog = useQuery(list);
  const items = catalog.data;
  const [lines, setLines] = useState<Line[]>([]);
  const verification = useRef<AbortController | null>(null);
  useEffect(() => () => verification.current?.abort(), [lines]);
  const verificationQuery = useMutation({
    ...recovery,
    networkMode: "always",
    mutationFn: (signal: AbortSignal) => verifyPrices(lang, signal),
  });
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
    if (!p.isAvailable || !ready) return;
    const old = lines.find((l) => l.id === p.id);
    save(
      old
        ? lines.map((l) => (l === old ? { ...l, qty: l.qty + qty } : l))
        : [...lines, { id: p.id, slug: p.slug, qty, price: cents(p) }],
    );
    if (!home) open(true);
    else toast.success(t.saved);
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
    const controller = new AbortController();
    verification.current = controller;
    const signal = AbortSignal.any([
      controller.signal,
      AbortSignal.timeout(150000),
    ]);
    setBusy(true);
    warn("");
    const fresh = await verificationQuery.mutateAsync(signal).catch(() => null);
    verification.current = null;
    setBusy(false);
    if (controller.signal.aborted) return false;
    if (!fresh || signal.aborted) {
      warn(t.error);
      return false;
    }
    void client.cancelQueries({ queryKey: list.queryKey });
    if (signal.aborted) return false;
    client.setQueryData(list.queryKey, fresh);
    const stale = rows.some(({ id, p }) => {
      const q = fresh.find((x) => x.id === id);
      return (
        !p || !q?.isAvailable || cents(q) !== cents(p) || q.slug !== p.slug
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
    catalog,
    home,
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
