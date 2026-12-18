"use client";
import Link from "next/link";
import { useState } from "react";
import {
  Menu,
  ShoppingBag,
  Search,
  Globe2,
  Sparkles,
  ArrowRight,
} from "lucide-react";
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
    <Link
      href="/"
      dir="ltr"
      className="font-logo text-4xl font-semibold tracking-wider text-primary uppercase lg:text-5xl"
    >
      Viora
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
    <>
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
                className="flex items-center gap-3 py-2 hover:bg-secondary"
              >
                <span className="w-14 shrink-0">
                  <Photo p={p} thumbnail />
                </span>
                <span className="min-w-0 grow">
                  <span className="eyebrow block truncate">{p.brand}</span>
                  <span className="line-clamp-2 text-sm font-medium wrap-anywhere">
                    <bdi>{p.name}</bdi>
                  </span>
                  <span className="text-xs text-muted-foreground">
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
          <Button asChild className="h-11">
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
          <p role="alert">{t.error}</p>
          <Button onClick={() => location.reload()}>{t.retry}</Button>
        </>
      )}
    </>
  );
}
export function Header() {
  const { t, lang, merch, settings, rows, drawer, open } = useShop();
  const [menu, toggle] = useState(false),
    [search, show] = useState(false);
  const language = (
    <Button
      variant="ghost"
      className="h-11 px-2"
      onClick={() => {
        document.cookie =
          "language=" +
          (lang === "ar" ? "en" : "ar") +
          ";path=/;max-age=31536000;SameSite=Lax";
        location.reload();
      }}
    >
      <Globe2 />
      {t.language}
    </Button>
  );
  const nav = (
    <>
      <ShopLinks />
      <Link href="/about">{t.about}</Link>
    </>
  );
  const count = rows.reduce((a, l) => a + l.qty, 0);
  return (
    <>
      <div className="flex min-h-8 items-center justify-center gap-3 bg-primary px-3 text-center text-xs font-medium text-primary-foreground">
        <Sparkles className="size-3.5" />
        {settings.phone ? t.announce : t.guest}
        <Sparkles className="size-3.5" />
      </div>
      <header className="sticky top-0 z-30 border-b bg-background">
        <div className="wrap flex h-16 items-center justify-between gap-2 lg:h-header">
          <div className="flex flex-1 lg:hidden">
            <Button
              size="icon"
              className="size-11"
              variant="ghost"
              aria-label={t.menu}
              onClick={() => toggle(true)}
            >
              <Menu className="size-6" />
            </Button>
          </div>
          <Logo />
          <nav className="hidden items-center gap-4 text-sm font-semibold lg:flex xl:gap-6 2xl:gap-8">
            {nav}
          </nav>
          <div className="flex flex-1 items-center justify-end lg:flex-none lg:gap-2">
            <div className="hidden lg:block">{language}</div>
            <Button
              variant="ghost"
              className="size-11 xl:w-60 xl:justify-start xl:rounded-full xl:bg-muted xl:px-4! xl:text-muted-foreground"
              size="icon"
              aria-label={t.search}
              onClick={() => show(true)}
            >
              <Search className="size-5" />
              <span className="hidden truncate xl:block">{t.find}</span>
            </Button>
            <Button
              variant="ghost"
              aria-label={t.cart}
              className="relative h-11 gap-1 px-1!"
              onClick={() => open(true)}
            >
              <ShoppingBag className="size-5" />
              <span className="grid size-5 place-items-center rounded-full bg-primary text-xs text-primary-foreground">
                {count}
              </span>
            </Button>
          </div>
        </div>
      </header>
      <Sheet open={menu} onOpenChange={toggle}>
        <SheetContent
          closeLabel={t.close}
          side={lang === "ar" ? "right" : "left"}
          className="w-9/10 overflow-y-auto p-5"
          aria-describedby={undefined}
        >
          <SheetTitle className="text-start">{t.menu}</SheetTitle>
          <Button
            variant="outline"
            className="h-11"
            onClick={() => {
              toggle(false);
              show(true);
            }}
          >
            <Search />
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
                  <Button key={c} asChild variant="secondary" className="h-11">
                    <Link href={"/collections?category=" + c}>
                      {categoryLabel(t, c)}
                    </Link>
                  </Button>
                ))}
              </div>
            </nav>
          )}
          {language}
        </SheetContent>
      </Sheet>
      <Sheet open={drawer} onOpenChange={open}>
        <SheetContent
          closeLabel={t.close}
          side={lang === "ar" ? "left" : "right"}
          className="w-full overflow-y-auto px-5 py-6 sm:max-w-md"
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
          className="max-h-9/10 overflow-auto sm:max-w-xl"
        >
          <DialogTitle className="text-start">{t.search}</DialogTitle>
          <Discovery close={() => show(false)} />
        </DialogContent>
      </Dialog>
    </>
  );
}
