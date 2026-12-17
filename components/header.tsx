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
  const { t, merch, settings } = useShop();
  return (
    <>
      <Link href="/collections">{t.collections}</Link>
      {!!merch.picks.length && <Link href="/#picks">{t.featured}</Link>}
      {!!merch.bundles.length && <Link href="/#bundles">{t.offers}</Link>}
      {!!merch.brands.length && <Link href="/#brands">{t.brands}</Link>}
      {(settings.phone || !!merch.active.length) && (
        <Link href="/#concerns">{t.skin}</Link>
      )}
      {!!merch.latest.length && <Link href="/#new">{t.latest}</Link>}
    </>
  );
}
export function Header() {
  const { t, lang, settings, rows, drawer, open } = useShop();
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
      <div className="flex min-h-9 items-center justify-center gap-3 bg-primary px-3 text-center text-xs font-medium text-primary-foreground">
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
          <nav className="hidden items-center gap-5 text-sm font-semibold xl:flex xl:gap-6 2xl:gap-8">
            {nav}
          </nav>
          <div className="hidden lg:flex xl:hidden">
            <nav className="flex items-center gap-4 text-sm font-medium">
              <Link href="/collections">{t.collections}</Link>
              <Link href="/about">{t.about}</Link>
              <Button variant="ghost" onClick={() => toggle(true)}>
                <Menu />
                {t.menu}
              </Button>
            </nav>
          </div>
          <div className="flex flex-1 items-center justify-end lg:flex-none lg:gap-2">
            <div className="hidden lg:block">{language}</div>
            <Button
              variant="ghost"
              className="size-11"
              size="icon"
              aria-label={t.search}
              onClick={() => show(true)}
            >
              <Search className="size-5" />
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
          <SearchBox />
          <nav
            onClick={() => toggle(false)}
            className="grid divide-y text-base font-medium [&_a]:py-4"
          >
            {nav}
            <Link href="/contact">{t.contact}</Link>
            <Link href="/shipping">{t.shipping}</Link>
          </nav>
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
          className="max-h-9/10 overflow-auto"
        >
          <DialogTitle className="text-start">{t.search}</DialogTitle>
          <SearchBox />
          <Link
            href="/collections"
            onClick={() => show(false)}
            className="flex items-center gap-2 text-sm font-semibold text-primary"
          >
            {t.collections}
            <ArrowRight className="size-4 rtl:rotate-180" />
          </Link>
        </DialogContent>
      </Dialog>
    </>
  );
}
