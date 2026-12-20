"use client";
import Link from "next/link";
import Image from "next/image";
import { useState, useRef, useEffect } from "react";
import { Menu, ShoppingBag, Search, Globe2, ArrowRight } from "lucide-react";
import { useShop } from "./shop";
import { Button } from "./ui/button";
import { Sheet, SheetContent, SheetTitle } from "./ui/sheet";
import { Dialog, DialogContent, DialogTitle } from "./ui/dialog";
import { Cart } from "./cart";
import { matches } from "@/lib/merchandising";
import { categoryLabel, productUrl } from "@/lib/catalog";
import { Photo, Price } from "./product";
import { SearchBox } from "./catalog";
export function Logo() {
  return (
    <Link href="/" className="block w-fit shrink-0">
      {/* Align the artwork below the SVG's transparent top margin. */}
      <Image
        src="/logo%20icon.svg"
        alt="Viora"
        width={229}
        height={107}
        unoptimized
        className="h-10 w-32 object-cover object-bottom lg:h-12 lg:w-40"
      />
    </Link>
  );
}
export function ShopLinks() {
  const { t, merch } = useShop();
  return (
    <>
      <Link href="/collections">{t.collections}</Link>
      {!!merch.latest.length && (
        <Link href="/collections?sort=new">{t.latest}</Link>
      )}
      {!!merch.brands.length && <Link href="/#brands">{t.brands}</Link>}
      {!!merch.bundles.length && (
        <Link href="/collections?category=bundle">{t.offers}</Link>
      )}
    </>
  );
}
function Discovery({ close }: { close: () => void }) {
  const { items, merch, t } = useShop();
  const [query, change] = useState("");
  const searching = !!query.trim();
  const results = searching
    ? (items?.filter((p) => matches(p, query)) ?? [])
    : merch.latest;
  return (
    <div
      className="grid min-w-0 gap-4"
      onKeyDown={(e) => {
        if (
          e.altKey ||
          e.metaKey ||
          e.ctrlKey ||
          !["ArrowUp", "ArrowDown"].includes(e.key)
        )
          return;
        const options = Array.from(
          e.currentTarget.querySelectorAll<HTMLElement>("input, a"),
        );
        const current = options.indexOf(e.target as HTMLElement);
        if (current === -1) return;
        e.preventDefault();
        options[
          (current + (e.key === "ArrowDown" ? 1 : -1) + options.length) %
            options.length
        ]?.focus();
      }}
    >
      <SearchBox onQuery={change} />
      {items ? (
        <>
          <div aria-live="polite" className="eyebrow">
            {searching ? t.result + " (" + results.length + ")" : t.latest}
          </div>
          <div className="divide-y">
            {results.slice(0, 5).map((p) => (
              <Link
                onClick={close}
                href={productUrl(p)}
                key={p.id}
                className="flex items-center gap-3 rounded-sm p-2 transition-colors hover:bg-secondary focus-visible:bg-accent-soft active:bg-neutral-hover [&>span:last-child]:max-w-20 sm:[&>span:last-child]:max-w-none"
              >
                <span className="w-14 shrink-0">
                  <Photo p={p} thumbnail />
                </span>
                <span className="min-w-0 grow">
                  <span className="eyebrow block truncate">{p.brand}</span>
                  <span className="line-clamp-2 text-sm font-medium wrap-anywhere">
                    <bdi>{p.name}</bdi>
                  </span>
                  <span
                    className={
                      p.isAvailable
                        ? "text-xs text-success"
                        : "text-xs text-muted-foreground"
                    }
                  >
                    {p.isAvailable ? t.available : t.sold}
                  </span>
                </span>
                <Price p={p} className="text-sm font-semibold" />
              </Link>
            ))}
            {!results.length && (
              <p className="text-sm">
                {t.none} · {t.trySearch}
              </p>
            )}
          </div>
          <Button asChild>
            <Link
              href={
                searching
                  ? "/search?q=" + encodeURIComponent(query)
                  : "/collections"
              }
              onClick={close}
            >
              {searching ? t.results : t.collections}
              <ArrowRight className="rtl:rotate-180" />
            </Link>
          </Button>
        </>
      ) : (
        <>
          <p role="alert" className="text-destructive">
            {t.error}
          </p>
          <Button onClick={() => location.reload()}>{t.retry}</Button>
        </>
      )}
    </div>
  );
}
export function Header() {
  const { t, lang, merch, settings, rows, drawer, open } = useShop();
  const [menu, toggle] = useState(false),
    [search, show] = useState(false);
  const searchTrigger = useRef<HTMLButtonElement>(null);
  const menuTrigger = useRef<HTMLButtonElement>(null);
  const cartTrigger = useRef<HTMLButtonElement>(null);
  const searchPanel = useRef<HTMLDivElement>(null);
  const badge = useRef<HTMLSpanElement>(null);
  const previous = useRef(0);
  const language = (
    <Button
      variant="ghost"
      aria-label={t.language}
      className="min-w-11 gap-1 px-2! text-xs hover:text-accent max-lg:px-0!"
      onClick={() => {
        document.cookie =
          "language=" +
          (lang === "ar" ? "en" : "ar") +
          ";path=/;max-age=31536000;SameSite=Lax";
        location.reload();
      }}
    >
      <Globe2 className="size-4" />
      {lang === "ar" ? "EN" : "AR"}
    </Button>
  );
  const nav = (
    <>
      <ShopLinks />
      <Link href="/about">{t.about}</Link>
    </>
  );
  const count = rows.reduce((a, l) => a + l.qty, 0);
  useEffect(() => {
    if (
      count > previous.current &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      badge.current?.animate(
        [{ scale: "1" }, { scale: "1.1" }, { scale: "1" }],
        { duration: 220, easing: "ease-out" },
      );
    previous.current = count;
  }, [count]);
  return (
    <>
      <div className="flex min-h-8 py-1.5 tracking-wide items-center justify-center gap-3 bg-primary px-3 text-center text-xs font-medium text-primary-foreground">
        <span aria-hidden="true" className="h-px w-6 bg-white/40 sm:w-12" />
        {settings.phone ? t.announce : t.guest}
        <span aria-hidden="true" className="h-px w-6 bg-white/40 sm:w-12" />
      </div>
      <header className="sticky top-0 z-30 border-b bg-background">
        <div className="wrap flex h-16 items-center justify-between gap-2 max-[360px]:gap-0 max-[360px]:px-2 lg:h-header">
          <div className="flex flex-1 lg:hidden">
            <Button
              size="icon"
              variant="ghost"
              ref={menuTrigger}
              aria-label={t.menu}
              onClick={() => toggle(true)}
            >
              <Menu className="size-5" />
            </Button>
            {language}
          </div>
          <Logo />
          <nav className="hidden items-center gap-4 text-sm font-semibold lg:flex xl:gap-6 2xl:gap-8">
            {nav}
          </nav>
          <div className="flex flex-1 items-center justify-end lg:flex-none lg:gap-2">
            <div className="hidden lg:block">{language}</div>
            <Button
              variant="ghost"
              className="xl:w-60 xl:justify-start xl:bg-muted xl:px-3! xl:text-muted-foreground"
              size="icon"
              ref={searchTrigger}
              aria-label={t.search}
              onClick={() => show(true)}
            >
              <Search className="size-5" />
              <span className="hidden truncate xl:block">{t.find}</span>
            </Button>
            <Button
              variant="ghost"
              ref={cartTrigger}
              aria-label={t.cart}
              size="icon"
              className="relative"
              onClick={() => open(true)}
            >
              <span
                ref={badge}
                aria-live="polite"
                className="pointer-events-none absolute -end-0.5 top-0 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-accent px-1 text-[11px] leading-none font-semibold text-accent-foreground tabular-nums ring-1 ring-background"
              >
                <bdi dir="ltr">{count > 99 ? "99+" : count}</bdi>
              </span>
              <ShoppingBag className="mt-1 size-5" />
            </Button>
          </div>
        </div>
      </header>
      <Sheet open={menu} onOpenChange={toggle}>
        <SheetContent
          closeLabel={t.close}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            if (!search) menuTrigger.current?.focus({ preventScroll: true });
          }}
          side={lang === "ar" ? "right" : "left"}
          className="w-9/10 overflow-y-auto p-5"
          aria-describedby={undefined}
        >
          <SheetTitle className="text-start">{t.menu}</SheetTitle>
          <Button
            variant="outline"
            onClick={() => {
              toggle(false);
              show(true);
            }}
          >
            <Search className="size-5" />
            {t.search}
          </Button>
          <nav
            onClick={() => toggle(false)}
            className="grid divide-y text-base font-medium [&_a]:py-4"
          >
            {nav}
            <Link href="/contact">{t.contact}</Link>
            <Link href="/shipping">{t.shipping}</Link>
          </nav>
          {!!merch.types.length && (
            <nav className="space-y-2" onClick={() => toggle(false)}>
              <strong>{t.categories}</strong>
              <div className="flex flex-wrap gap-2">
                {merch.types.map((c) => (
                  <Button key={c} asChild variant="secondary">
                    <Link href={"/collections?category=" + c}>
                      {categoryLabel(t, c)}
                    </Link>
                  </Button>
                ))}
              </div>
            </nav>
          )}
        </SheetContent>
      </Sheet>
      <Sheet open={drawer} onOpenChange={open}>
        <SheetContent
          closeLabel={t.close}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            cartTrigger.current?.focus({ preventScroll: true });
          }}
          side={lang === "ar" ? "left" : "right"}
          className="w-full overflow-y-auto px-4 py-6 sm:max-w-md sm:px-5"
          aria-describedby={undefined}
        >
          <SheetTitle className="flex items-center gap-3 border-b pb-5 text-xl">
            <ShoppingBag />
            {t.cart} ({count})
          </SheetTitle>
          <Cart sheet />
        </SheetContent>
      </Sheet>
      <Dialog open={search} onOpenChange={show}>
        <DialogContent
          closeLabel={t.close}
          aria-describedby={undefined}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            searchTrigger.current?.focus({ preventScroll: true });
          }}
          onOpenAutoFocus={(event) => {
            const field = searchPanel.current?.querySelector("input");
            if (field) {
              event.preventDefault();
              field.focus();
            }
          }}
          className="max-h-[90dvh] overflow-auto p-4 sm:max-w-xl sm:p-6"
        >
          <DialogTitle className="text-start">{t.search}</DialogTitle>
          <div className="min-w-0" ref={searchPanel}>
            <Discovery close={() => show(false)} />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
