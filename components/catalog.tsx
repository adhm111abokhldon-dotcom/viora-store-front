"use client";
import { useSearchParams, usePathname } from "next/navigation";
import { paginate } from "@/lib/pagination";
import { Pages } from "./pages";
import { useRef, useEffect, useState } from "react";
import { newest, matches } from "@/lib/merchandising";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "./ui/sheet";
import { Search, SlidersHorizontal, SearchX, X } from "lucide-react";
import Link from "next/link";
import {
  categoryLabel,
  cents,
  categories,
  concerns,
  brandSlug,
} from "@/lib/catalog";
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
  const input = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(initial);
  function update(value: string) {
    setValue(value);
    onQuery?.(value);
  }
  return (
    <form
      action="/search"
      role="search"
      className="group flex h-11 items-center rounded-md bg-background text-muted-foreground ring-1 ring-inset ring-input transition-shadow not-focus-within:hover:ring-muted-foreground focus-within:ring-2 focus-within:ring-ring"
      onSubmit={
        run
          ? (e) => {
              e.preventDefault();
              run(String(new FormData(e.currentTarget).get("q") || ""));
            }
          : undefined
      }
    >
      <Button
        type="submit"
        variant="ghost"
        size="icon"
        className="hover:bg-transparent group-focus-within:text-accent focus-visible:outline-offset-[-3px]"
        aria-label={t.search}
      >
        <Search className="size-5" />
      </Button>
      <Input
        className="rounded-none border-0 ps-0 text-foreground focus-visible:ring-0"
        name="q"
        aria-label={t.search}
        placeholder={t.find}
        ref={input}
        value={value}
        enterKeyHint="search"
        autoComplete="off"
        onChange={(e) => update(e.target.value)}
      />
      {value && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="hover:bg-transparent focus-visible:outline-offset-[-3px]"
          aria-label={t.clearSearch}
          onClick={() => {
            update("");
            run?.("");
            input.current?.focus();
          }}
        >
          <X className="size-5" />
        </Button>
      )}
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
    const next = new URLSearchParams(location.search);
    next.delete("page");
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
    merch.types.find((c) => params.get("category") === c) ??
    (params.get("group") === "bundles" ? "bundle" : undefined);
  const featured = params.get("featured") === "true",
    best = params.get("bestSeller") === "true";
  const results = (items || []).filter(
    (p) =>
      (!category || p.category === category) &&
      (!featured || p.isFeatured) &&
      (!best || p.isBestSeller) &&
      (!concern || p.skinConcerns.includes(concern)) &&
      (!selected || (p.brand && brandSlug(p.brand) === brandSlug(selected))) &&
      (!stock || p.isAvailable === (stock === "in")) &&
      matches(p, q),
  );
  if (order === "new") results.sort(newest);
  if (order === "low" || order === "high")
    results.sort((a, b) => (cents(a) - cents(b)) * (order === "low" ? 1 : -1));
  const slice = paginate(results, params.get("page"));
  const heading = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const next = new URLSearchParams(params);
    if (!next.has("page") || next.get("page") === String(slice.page)) return;
    if (slice.page === 1) next.delete("page");
    else next.set("page", String(slice.page));
    window.history.replaceState(null, "", path + (next.size ? "?" + next : ""));
  }, [params, path, slice.page]);
  function go(page: number) {
    if (page === slice.page) return;
    set("page", page === 1 ? "" : String(page));
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({
      block: "start",
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  const chips = [
    ["q", q],
    ["brand", brand ? "" : selected],
    ["category", category && categoryLabel(t, category)],
    ["concern", concern && t[concern]],
    ["stock", stock && (stock === "in" ? t.available : t.sold)],
    ["featured", featured && t.featured],
    ["bestSeller", best && t.best],
  ].filter((pair): pair is [string, string] => !!pair[1]);
  const count = chips.filter(([k]) => k !== "q").length;
  function filter(key: string, label: string, options: string[][]) {
    const value = options.some(([v]) => v === params.get(key))
      ? params.get(key)!
      : "all";
    return (
      <Select
        dir={lang === "ar" ? "rtl" : "ltr"}
        value={value}
        onValueChange={(v) => set(key, v)}
      >
        <SelectTrigger
          aria-label={label}
          data-active={value !== "all"}
          className="w-full min-w-0 gap-2 rounded-full border-border bg-background text-start hover:border-muted-foreground data-[active=true]:border-accent lg:w-fit lg:max-w-60 lg:gap-3 lg:px-4 lg:data-[size=default]:h-10 [&_[data-slot=select-value]]:truncate"
        >
          <SelectValue>
            {value === "all" && key !== "sort" ? label : undefined}
          </SelectValue>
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
      {brand
        ? null
        : filter("brand", t.brand, [
            ["all", t.any],
            ...brands.map((b) => [b, b]),
          ])}
      {!!merch.types.length &&
        filter("category", t.category, [
          ["all", t.allCategories],
          ...merch.types.map((c) => [c, categoryLabel(t, c)]),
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
    <section className="space-y-4">
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 sm:grid-cols-[minmax(0,1fr)_auto_auto] lg:grid-cols-[minmax(0,1fr)_auto]">
        <div className="col-span-2 min-w-0 sm:col-span-1 [&_form]:rounded-full [&_form]:bg-muted [&_form:not(:focus-within,:hover)]:ring-border">
          <SearchBox key={q} initial={q} run={(v) => set("q", v)} />
        </div>
        <Sheet open={open} onOpenChange={toggle}>
          <SheetTrigger asChild>
            <Button
              variant="outline"
              data-active={count > 0}
              className="rounded-full shadow-none data-[active=true]:border-accent lg:hidden"
            >
              <SlidersHorizontal className="size-5" />
              {t.filters}
              {count > 0 && " (" + count + ")"}
            </Button>
          </SheetTrigger>
          <SheetContent
            closeLabel={t.close}
            side="bottom"
            aria-describedby={undefined}
            className="mx-auto max-h-9/10 max-w-xl gap-5 overflow-auto rounded-t-xl p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] [&>*]:shrink-0"
          >
            <SheetTitle className="text-start">{t.filters}</SheetTitle>
            {controls}
            <Button variant="link" onClick={clear}>
              {t.clear}
            </Button>
            <SheetClose asChild>
              <Button className="cta sticky bottom-0">
                {t.show} ({results.length})
              </Button>
            </SheetClose>
          </SheetContent>
        </Sheet>
        {sort}
        <div className="hidden flex-wrap gap-2 lg:col-span-2 lg:flex">
          {controls}
        </div>
      </div>
      <div
        ref={heading}
        tabIndex={-1}
        className="flex flex-wrap items-center gap-2 text-sm rounded-sm"
      >
        <span role="status" className="me-auto text-muted-foreground">
          <span
            key={params.toString()}
            className="inline-block motion-safe:animate-[results-in_180ms_ease-out]"
          >
            {t.result} ({slice.total})
            {slice.totalPages > 1 &&
              " · " + t.page + " " + slice.page + "/" + slice.totalPages}
          </span>
        </span>
        {chips.map(([key, label]) => (
          <Button
            key={key}
            variant="secondary"
            className="max-w-full rounded-full border border-transparent hover:border-primary/40"
            aria-label={t.remove + " " + label}
            onClick={() => set(key, "")}
          >
            <bdi className="truncate">{label}</bdi>
            <X />
          </Button>
        ))}
        {(chips.length > 1 || order) && (
          <Button variant="link" onClick={clear}>
            {t.clearAll}
          </Button>
        )}
      </div>
      {results.length ? (
        <>
          <Grid products={slice.items} />
          <Pages page={slice.page} totalPages={slice.totalPages} go={go} />
        </>
      ) : (
        <div className="space-y-4 bg-muted px-4 py-14 text-center">
          <SearchX className="mx-auto size-8" />
          <h2>{t.none}</h2>
          {!!items?.length && <p>{t.trySearch}</p>}
          {chips.length > 0 && (
            <Button className="me-2" variant="outline" onClick={clear}>
              {t.clear}
            </Button>
          )}
          <Button asChild>
            {items?.length ? (
              <Link href="/collections">{t.collections}</Link>
            ) : (
              <Link href="/contact">{t.contact}</Link>
            )}
          </Button>
        </div>
      )}
    </section>
  );
}
