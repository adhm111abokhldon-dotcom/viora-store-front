"use client";
import { useSearchParams, usePathname } from "next/navigation";
import { useState } from "react";
import { newest, matches } from "@/lib/merchandising";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "./ui/sheet";
import { Search, SlidersHorizontal, SearchX } from "lucide-react";
import Link from "next/link";
import { cents, categories, concerns } from "@/lib/catalog";
import { useShop } from "./shop";
import { Grid } from "./product";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "./ui/select";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
export function SearchBox({
  initial = "",
  onQuery,
  run,
}: {
  initial?: string;
  onQuery?: (v: string) => void;
  run?: (q: string) => void;
}) {
  const { t } = useShop();
  return (
    <form
      action="/search"
      role="search"
      className="flex items-center rounded-md border bg-background px-2 focus-within:ring-2 focus-within:ring-ring"
      onSubmit={
        run
          ? (e) => {
              e.preventDefault();
              run(String(new FormData(e.currentTarget).get("q") || ""));
            }
          : undefined
      }
    >
      <Input
        className="h-11 border-0 shadow-none focus-visible:ring-0"
        name="q"
        aria-label={t.search}
        placeholder={t.find}
        defaultValue={initial}
        onChange={(e) => onQuery?.(e.target.value)}
      />
      <Button variant="ghost" size="icon" aria-label={t.search}>
        <Search />
      </Button>
    </form>
  );
}
export function Catalog({ brand }: { brand?: string }) {
  const params = useSearchParams(),
    path = usePathname();
  const { items, t, lang, merch } = useShop();
  const [open, toggle] = useState(false);
  const concern = concerns.find((c) => params.get("concern") === c);
  const brands = merch.brands;
  function set(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (key === "category") next.delete("group");
    if (!value || (key !== "q" && value === "all")) next.delete(key);
    else next.set(key, value);
    window.history.pushState(null, "", path + (next.size ? "?" + next : ""));
  }
  const q = params.get("q") || "",
    stock = params.get("stock"),
    order = params.get("sort"),
    selected = brand || params.get("brand");
  const category =
    categories.find((c) => params.get("category") === c) ??
    (params.get("group") === "bundles" ? "bundle" : undefined);
  const featured = params.get("featured") === "true",
    best = params.get("bestSeller") === "true";
  const results = (items || []).filter(
    (p) =>
      (!category || p.category === category) &&
      (!featured || p.isFeatured) &&
      (!best || p.isBestSeller) &&
      (!concern || p.skinConcerns.includes(concern)) &&
      (!selected || p.brand === selected) &&
      (!stock || p.isAvailable === (stock === "in")) &&
      matches(p, q),
  );
  if (order === "new") results.sort(newest);
  if (order === "low" || order === "high")
    results.sort((a, b) => (cents(a) - cents(b)) * (order === "low" ? 1 : -1));
  function filter(key: string, label: string, options: string[][]) {
    return (
      <Select
        dir={lang === "ar" ? "rtl" : "ltr"}
        value={
          options.some(([v]) => v === params.get(key))
            ? params.get(key)!
            : "all"
        }
        onValueChange={(v) => set(key, v)}
      >
        <SelectTrigger
          aria-label={label}
          className="w-full data-[size=default]:h-11"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map(([v, title]) => (
            <SelectItem value={v} key={v}>
              {title}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  }
  const sort = filter("sort", t.sort, [
    ["all", t.recommended],
    ["new", t.new],
    ["low", t.low],
    ["high", t.high],
  ]);
  const controls = (
    <>
      {" "}
      {brand ? (
        <Link href="/collections" className="self-center underline">
          {t.any}
        </Link>
      ) : (
        filter("brand", t.brand, [["all", t.any], ...brands.map((b) => [b, b])])
      )}
      {!!merch.types.length &&
        filter("category", t.category, [
          ["all", t.allCategories],
          ...merch.types.map((c) => [c, t[c]]),
        ])}
      {!!merch.active.length &&
        filter("concern", t.skin, [
          ["all", t.allConcerns],
          ...merch.active.map((c) => [c, t[c]]),
        ])}
      {filter("stock", t.availability, [
        ["all", t.both],
        ["in", t.available],
        ["out", t.sold],
      ])}
    </>
  );
  const clear = () => window.history.pushState(null, "", path);
  return (
    <section className="space-y-5">
      <div className="grid grid-cols-2 gap-2 border-y py-3 lg:grid-cols-4">
        <div className="col-span-2 min-w-0 grow">
          <SearchBox key={q} initial={q} run={(v) => set("q", v)} />
        </div>
        <div className="hidden gap-3 lg:col-span-4 lg:row-start-2 lg:flex">
          {controls}
        </div>
        <Sheet open={open} onOpenChange={toggle}>
          <SheetTrigger asChild>
            <Button variant="outline" className="h-11 lg:hidden">
              <SlidersHorizontal />
              {t.filters}
            </Button>
          </SheetTrigger>
          <SheetContent
            closeLabel={t.close}
            side="bottom"
            aria-describedby={undefined}
            className="mx-auto max-h-9/10 max-w-xl gap-5 overflow-auto rounded-t-xl p-6"
          >
            <SheetTitle className="text-start">{t.filters}</SheetTitle>
            {controls}
            <Button variant="link" onClick={clear}>
              {t.clear}
            </Button>
            <SheetClose asChild>
              <Button className="cta">
                {t.show} ({results.length})
              </Button>
            </SheetClose>
          </SheetContent>
        </Sheet>
        <div className="min-w-0 lg:col-span-2">{sort}</div>
      </div>
      {(!brand || params.size > 0) && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span aria-live="polite" className="font-medium">
            {category && t[category] + " · "}
            {featured && t.featured + " · "}
            {best && t.best + " · "}
            {concern && t[concern] + " · "}
            {t.result} ({results.length})
          </span>
          {params.size > 0 && (
            <Button variant="link" onClick={clear}>
              {t.clear}
            </Button>
          )}
        </div>
      )}
      {results.length ? (
        <Grid products={results} />
      ) : (
        <div className="space-y-4 bg-muted px-4 py-14 text-center">
          <SearchX className="mx-auto size-8" />
          <h2>{t.none}</h2>
          <p>{t.trySearch}</p>
          <Button asChild>
            <Link href="/collections">{t.collections}</Link>
          </Button>
        </div>
      )}
    </section>
  );
}
