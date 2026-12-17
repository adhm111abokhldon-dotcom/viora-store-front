"use client";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import {
  Menu,
  ShoppingBag,
  Search,
  ArrowRight,
  Leaf,
  MessageCircle,
  Globe2,
} from "lucide-react";
import { Product, Settings, brandSlug } from "@/lib/catalog";
import { Lang, Route } from "@/lib/copy";
import { Shop, useShopState, useShop } from "./shop";
import { Button } from "./ui/button";
import { Sheet, SheetContent, SheetTitle } from "./ui/sheet";
import { Dialog, DialogContent, DialogTitle } from "./ui/dialog";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
  BreadcrumbPage,
} from "./ui/breadcrumb";
import { Grid, Detail } from "./product";
import { Cart } from "./cart";
import { SearchBox, Catalog, Brands } from "./catalog";
function Logo() {
  return (
    <Link
      href="/"
      dir="ltr"
      className="font-logo text-4xl tracking-wider uppercase md:text-5xl"
    >
      Viora
    </Link>
  );
}
function Header() {
  const { t, lang, rows, drawer, open, items, settings } = useShop();
  const [menu, toggle] = useState(false),
    [search, show] = useState(false);
  const nav = (
    <>
      <Link href="/collections">{t.collections}</Link>
      {items?.some((p) => p.brand) && <Link href="/#brands">{t.brands}</Link>}
      <Link href="/about">{t.about}</Link>
      <Link href="/contact">{t.contact}</Link>
    </>
  );
  const language = (
    <Button
      variant="ghost"
      className="px-1"
      onClick={() => {
        document.cookie =
          "language=" +
          (lang === "ar" ? "en" : "ar") +
          ";path=/;max-age=31536000;SameSite=Lax";
        window.location.reload();
      }}
    >
      <Globe2 />
      {t.language}
    </Button>
  );
  return (
    <>
      <div className="flex h-9 items-center justify-center gap-2 bg-primary text-xs font-medium text-primary-foreground">
        <MessageCircle className="size-4" />
        {settings.phone ? t.announce : t.guest}
      </div>
      <header className="border-b">
        <div className="wrap grid h-18 grid-cols-3 items-center md:h-23">
          <nav className="hidden items-center gap-6 text-sm font-medium whitespace-nowrap lg:flex">
            {nav}
          </nav>
          <div className="flex lg:hidden">
            <Button
              variant="ghost"
              size="icon"
              aria-label={t.menu}
              onClick={() => toggle(true)}
            >
              <Menu className="size-6" />
            </Button>
          </div>
          <div className="justify-self-center">
            <Logo />
          </div>
          <div className="flex items-center justify-end sm:gap-3">
            <div className="hidden sm:block">{language}</div>
            <Button
              variant="ghost"
              size="icon"
              aria-label={t.search}
              onClick={() => show(true)}
            >
              <Search className="size-5" />
            </Button>
            <Button
              variant="ghost"
              aria-label={t.cart}
              className="gap-1 px-0"
              onClick={() => open(true)}
            >
              <ShoppingBag className="size-5" />
              <span className="grid size-5 place-items-center rounded-full bg-primary text-xs text-primary-foreground">
                {rows.reduce((a, l) => a + l.qty, 0)}
              </span>
            </Button>
          </div>
        </div>
      </header>
      <Sheet open={menu} onOpenChange={toggle}>
        <SheetContent
          closeLabel={t.close}
          side={lang === "ar" ? "right" : "left"}
          className="p-6"
          aria-describedby={undefined}
        >
          <SheetTitle>{t.menu}</SheetTitle>
          <nav className="grid gap-6" onClick={() => toggle(false)}>
            {nav}
            <Link href="/shipping">{t.shipping}</Link>
          </nav>
          {language}
        </SheetContent>
      </Sheet>
      <Sheet open={drawer} onOpenChange={open}>
        <SheetContent
          closeLabel={t.close}
          side={lang === "ar" ? "left" : "right"}
          className="w-full overflow-auto p-6 sm:max-w-md"
          aria-describedby={undefined}
        >
          <SheetTitle>{t.cart}</SheetTitle>
          <Cart sheet />
        </SheetContent>
      </Sheet>
      <Dialog open={search} onOpenChange={show}>
        <DialogContent closeLabel={t.close} aria-describedby={undefined}>
          <DialogTitle>{t.search}</DialogTitle>
          <SearchBox />
        </DialogContent>
      </Dialog>
    </>
  );
}
function Retry() {
  const { t } = useShop();
  return (
    <div role="alert" className="space-y-5 py-12 text-center">
      <p>{t.error}</p>
      <Button onClick={() => location.reload()}>{t.retry}</Button>
    </div>
  );
}
function Home() {
  const { t, items } = useShop();
  const featured = items
    ?.slice()
    .sort((a, b) => Number(b.isAvailable) - Number(a.isAvailable))
    .slice(0, 4);
  const sets = items?.filter((p) =>
    /\bbundle\b|مجموعة/.test(p.name.toLowerCase()),
  );
  return (
    <>
      <section className="grid bg-secondary md:grid-cols-2">
        <div className="flex flex-col items-start justify-center px-6 py-10 sm:px-12 lg:px-20 lg:py-16 xl:ps-28">
          <div className="eyebrow flex items-center gap-3">
            <Leaf className="size-5" />
            {t.intro}
          </div>
          <h1 className="mt-5 text-6xl leading-none md:text-7xl xl:text-8xl">
            {t.hero}
            <br />
            <em className="text-accent-foreground">{t.accent}</em>
          </h1>
          <p className="mt-5 max-w-sm leading-relaxed text-muted-foreground md:text-lg">
            {t.lead}
          </p>
          <Button asChild className="cta mt-7">
            <Link href="/collections">
              {t.shop}
              <ArrowRight className="ms-4 size-5 rtl:rotate-180" />
            </Link>
          </Button>
        </div>
        <div className="relative aspect-video md:aspect-auto md:min-h-120 xl:min-h-140">
          <Image
            src="/ritual.png"
            fill
            preload
            alt=""
            sizes="(min-width:768px) 50vw,100vw"
            className="object-cover"
          />
        </div>
      </section>
      <section className="wrap space-y-7 py-12 md:py-16">
        <div className="flex items-center justify-between">
          <h2>{t.featured}</h2>
          <Link
            href="/collections"
            className="flex items-center gap-3 border-b pb-1 text-sm"
          >
            {t.all}
            <ArrowRight className="size-4 rtl:rotate-180" />
          </Link>
        </div>
        {!featured ? (
          <Retry />
        ) : featured.length ? (
          <Grid products={featured} />
        ) : (
          <p>{t.none}</p>
        )}
      </section>
      <Brands />
      {!!sets?.length && (
        <section className="wrap space-y-6 py-12">
          <h2>{t.offers}</h2>
          <Grid products={sets} />
        </section>
      )}
    </>
  );
}
function Footer() {
  const { t, settings } = useShop();
  return (
    <footer className="mt-auto bg-secondary">
      <div className="wrap grid gap-10 py-14 md:grid-cols-3">
        <div>
          <Logo />
          <p className="mt-3 text-sm">{t.label}</p>
        </div>
        <nav className="grid content-start gap-3 text-sm">
          <strong>{t.browse}</strong>
          <Link href="/collections">{t.collections}</Link>
          <Link href="/about">{t.about}</Link>
          <Link href="/search">{t.search}</Link>
        </nav>
        <nav className="grid content-start gap-3 text-sm">
          <strong>{t.help}</strong>
          <Link href="/contact">{t.contact}</Link>
          <Link href="/shipping">{t.shipping}</Link>
          {settings.phone && (
            <a href={"https://wa.me/" + settings.phone}>WhatsApp</a>
          )}
          {settings.instagram && <a href={settings.instagram}>Instagram</a>}
          {settings.facebook && <a href={settings.facebook}>Facebook</a>}
        </nav>
      </div>
    </footer>
  );
}
type Props = {
  route: Route;
  slug?: string;
  product?: Product;
  initial: Product[] | null;
  settings: Settings;
  lang: Lang;
};
export default function Store({
  route,
  slug,
  product,
  initial,
  settings,
  lang,
}: Props) {
  const shop = useShopState(initial, settings, lang);
  const { items, t } = shop;
  const brand =
    slug && route === "collections"
      ? items?.find(
          (x) => x.brand && brandSlug(x.brand) === encodeURIComponent(slug),
        )?.brand
      : undefined;
  const title = product?.name || brand || t[route];
  const info = route === "contact" || route === "about" || route === "shipping";
  return (
    <Shop.Provider value={shop}>
      <div
        className={
          product
            ? "flex min-h-screen flex-col pb-20 md:pb-0"
            : "flex min-h-screen flex-col"
        }
      >
        <Header />
        {route === "home" ? (
          <main>
            <Home />
          </main>
        ) : (
          <main data-detail={!!product} className="wrap space-y-8 pt-7 pb-20">
            <Breadcrumb aria-label={t.crumb}>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link href="/">{t.home}</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                {slug && (
                  <>
                    <BreadcrumbItem>
                      <BreadcrumbLink asChild>
                        <Link href="/collections">{t.collections}</Link>
                      </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                  </>
                )}
                <BreadcrumbItem>
                  <BreadcrumbPage>{title}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
            {!product && <h1>{title}</h1>}
            {info ? (
              <div className="max-w-xl space-y-6 leading-8">
                <p>
                  {
                    t[
                      route === "about"
                        ? "aboutText"
                        : route === "shipping"
                          ? "shippingText"
                          : "contactText"
                    ]
                  }
                </p>
                {route === "shipping" && <p>{t.fee}</p>}
                {route === "about" ? (
                  <Button asChild className="cta">
                    <Link href="/collections">{t.shop}</Link>
                  </Button>
                ) : settings.phone ? (
                  <Button asChild className="cta">
                    <a href={"https://wa.me/" + settings.phone}>{t.message}</a>
                  </Button>
                ) : (
                  <p>{t.offline}</p>
                )}
              </div>
            ) : !items ? (
              <Retry />
            ) : route === "products" ? (
              product ? (
                <Detail p={product} />
              ) : (
                <Retry />
              )
            ) : route === "checkout" || route === "cart" ? (
              <div className={route === "cart" ? "max-w-2xl" : ""}>
                <Cart checkout={route === "checkout"} />
              </div>
            ) : (
              <Catalog brand={brand || undefined} />
            )}
          </main>
        )}
        <Footer />
      </div>
    </Shop.Provider>
  );
}
