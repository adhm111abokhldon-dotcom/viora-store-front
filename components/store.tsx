"use client";
import Link from "next/link";
import { Header } from "./header";
import { Home } from "./home";
import { Footer } from "./footer";
import { WhatsAppHelp } from "./whatsapp-help";
import { Product, Settings, brandSlug } from "@/lib/catalog";
import { Lang, Route } from "@/lib/copy";
import { Shop, useShopState } from "./shop";
import { Button } from "./ui/button";
import { Detail } from "./product";
import { Cart } from "./cart";
import { Catalog } from "./catalog";
import { Retry } from "./home";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
  BreadcrumbPage,
} from "./ui/breadcrumb";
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
  const shop = useShopState(initial, settings, lang, route === "home");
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
            ? "flex min-h-screen flex-col pb-28 md:pb-0"
            : "flex min-h-screen flex-col"
        }
      >
        <Header />
        {route === "home" ? (
          <main>
            <Home />
          </main>
        ) : (
          <main data-detail={!!product} className="wrap space-y-5 pt-4 pb-12">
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
                        <Link
                          href={
                            product?.brand
                              ? "/collections/" + brandSlug(product.brand)
                              : brand
                                ? "/#brands"
                                : "/collections"
                          }
                        >
                          {product?.brand || (brand ? t.brands : t.collections)}
                        </Link>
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
            {!product &&
              (brand ? (
                <div className="flex flex-wrap items-center justify-between gap-3 bg-secondary px-6 py-4">
                  <h1 className="wrap-anywhere">
                    <bdi>{brand}</bdi>
                  </h1>
                  <Link href="/collections" className="text-sm underline">
                    {t.any}
                  </Link>
                </div>
              ) : (
                <h1>{title}</h1>
              ))}
            {info ? (
              <div className="max-w-2xl space-y-6 border-y py-7 leading-8 text-pretty md:text-lg [&_p]:max-w-prose">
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
                {route === "shipping" && (
                  <p className="bg-muted p-4 text-base font-medium">{t.fee}</p>
                )}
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
                <nav className="flex flex-wrap gap-x-6 border-t pt-4 text-sm font-medium underline underline-offset-4">
                  {(["about", "shipping", "contact"] as const)
                    .filter((key) => key !== route)
                    .map((key) => (
                      <Link
                        className="flex min-h-11 items-center hover:text-muted-foreground"
                        key={key}
                        href={"/" + key}
                      >
                        {t[key]}
                      </Link>
                    ))}
                </nav>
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
              <div
                className={
                  route === "cart"
                    ? "mx-auto max-w-2xl bg-muted/50 p-4 md:p-8"
                    : ""
                }
              >
                <Cart checkout={route === "checkout"} />
              </div>
            ) : (
              <Catalog brand={brand || undefined} />
            )}
          </main>
        )}
        <Footer />
        {settings.phone && <WhatsAppHelp phone={settings.phone} label={t.ask} />}
      </div>
    </Shop.Provider>
  );
}
