"use client";
import { useSearchParams, usePathname } from "next/navigation";
import { Search } from "lucide-react";
import Link from "next/link";
import { brandSlug, cents } from "@/lib/catalog";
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
  run,
}: {
  initial?: string;
  run?: (q: string) => void;
}) {
  const { t } = useShop();
  return (
    <form
      action="/search"
      role="search"
      className="flex items-center rounded-full border bg-background px-2"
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
  const { items, t, lang } = useShop();
  const brands = Array.from(
    new Set(items?.map((p) => p.brand).filter((x): x is string => !!x)),
  ).sort();
  function set(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (!value || (key !== "q" && value === "all")) next.delete(key);
    else next.set(key, value);
    window.history.pushState(null, "", path + (next.size ? "?" + next : ""));
  }
  const q = params.get("q") || "",
    stock = params.get("stock"),
    order = params.get("sort"),
    selected = brand || params.get("brand");
  const results = (items || []).filter(
    (p) =>
      (!selected || p.brand === selected) &&
      (!stock || p.isAvailable === (stock === "in")) &&
      [p.name, p.brand, p.shortDescription]
        .join(" ")
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  if (order === "low" || order === "high")
    results.sort((a, b) => (cents(a) - cents(b)) * (order === "low" ? 1 : -1));
  function filter(key: string, label: string, options: string[][]) {
    return (
      <Select
        dir={lang === "ar" ? "rtl" : "ltr"}
        value={params.get(key) || "all"}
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
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <div className="col-span-2">
          <SearchBox key={q} initial={q} run={(v) => set("q", v)} />
        </div>
        {brand ? (
          <Link href="/collections" className="self-center underline">
            {t.any}
          </Link>
        ) : (
          filter("brand", t.brand, [
            ["all", t.any],
            ...brands.map((b) => [b, b]),
          ])
        )}
        {filter("stock", t.availability, [
          ["all", t.both],
          ["in", t.available],
          ["out", t.sold],
        ])}
        {filter("sort", t.sort, [
          ["all", t.new],
          ["low", t.low],
          ["high", t.high],
        ])}
      </div>
      <div className="flex items-center justify-between text-sm">
        <span aria-live="polite">
          {t.result} ({results.length})
        </span>
        {params.size > 0 && (
          <Button
            variant="link"
            onClick={() => window.history.pushState(null, "", path)}
          >
            {t.clear}
          </Button>
        )}
      </div>
      {results.length ? (
        <Grid products={results} />
      ) : (
        <p className="py-10 text-center">{t.none}</p>
      )}
    </div>
  );
}
export function Brands() {
  const { items, t } = useShop();
  const brands = Array.from(
    new Set(items?.map((p) => p.brand).filter((x): x is string => !!x)),
  ).sort();
  return brands.length ? (
    <section id="brands" className="wrap space-y-7 py-14">
      <h2>{t.brands}</h2>
      <div className="flex flex-wrap gap-3">
        {brands.map((b) => (
          <Button key={b} variant="outline" className="rounded-full" asChild>
            <Link href={"/collections/" + brandSlug(b)}>{b}</Link>
          </Button>
        ))}
      </div>
    </section>
  ) : null;
}
