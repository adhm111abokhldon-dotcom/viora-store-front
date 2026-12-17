"use client";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  MessageCircle,
  RefreshCw,
} from "lucide-react";
import { brandSlug } from "@/lib/catalog";
import { useShop } from "./shop";
import { Button } from "./ui/button";
import { Photo, ProductShelf } from "./product";

export function Retry() {
  const { t } = useShop();
  return (
    <div role="alert" className="space-y-4 bg-muted p-8 text-center">
      <p>{t.error}</p>
      <Button onClick={() => location.reload()}>
        <RefreshCw />
        {t.retry}
      </Button>
    </div>
  );
}
function Hero() {
  const { t } = useShop();
  return (
    <section className="relative isolate overflow-hidden bg-rosewash">
      <Image
        alt=""
        preload
        src="/beauty.png"
        fill
        sizes="100vw"
        className="portrait -z-10 object-cover rtl:-scale-x-100"
      />
      <div className="wrap flex min-h-44 flex-col items-start justify-center py-5 sm:min-h-52 lg:min-h-60 xl:min-h-68">
        <p className="eyebrow mb-2 hidden text-primary sm:block">{t.intro}</p>
        <h1 className="campaign">
          {t.hero}
          <br />
          <em className="font-serif text-primary">{t.accent}</em>
        </h1>
        <Button asChild className="mt-4 h-11 px-5!">
          <Link href="/collections">
            {t.shopNow}
            <ArrowRight className="ms-2 rtl:rotate-180" />
          </Link>
        </Button>
      </div>
    </section>
  );
}
function Brands() {
  const { merch, t } = useShop();
  if (!merch.brands.length) return null;
  return (
    <section id="brands" className="wrap section-block">
      <h2>{t.featuredBrands}</h2>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
        {merch.brands.map((brand) => {
          const group = merch.groups.get(brand)!;
          const images = group.filter((p) => p.images.length).slice(0, 2);
          return (
            <Link
              key={brand}
              href={"/collections/" + brandSlug(brand)}
              className="group flex min-h-25 flex-col-reverse items-center justify-center gap-2 overflow-hidden rounded-md bg-secondary p-3 transition-colors hover:bg-accent md:flex-row md:justify-between"
            >
              <div className="min-w-0">
                <h3 className="text-sm font-semibold wrap-anywhere text-wine lg:text-lg">
                  {brand}
                </h3>
                <span className="mt-2 flex items-center gap-2 text-sm text-primary">
                  {t.result} ({group.length})
                  <ArrowUpRight className="size-4 rtl:-scale-x-100" />
                </span>
              </div>
              <div className="flex shrink-0 justify-center -space-x-10 rtl:space-x-reverse">
                {images.map((p) => (
                  <div
                    key={p.id}
                    className="w-16 shrink-0 transition-transform group-hover:scale-105"
                  >
                    <Photo p={p} thumbnail />
                  </div>
                ))}
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
export function Home() {
  const { t, merch, items, settings } = useShop();
  const { picks, bundles, latest, shelves, active, best, more } = merch;
  return (
    <>
      <Hero />
      {!items ? (
        <Retry />
      ) : !items.length ? (
        <p className="wrap py-10">{t.none}</p>
      ) : null}
      <ProductShelf
        id="new"
        title={t.latest}
        products={latest}
        href="/collections?sort=new"
      />
      <ProductShelf
        title={t.best}
        products={best}
        href="/collections?bestSeller=true"
      />
      {!!bundles.length && (
        <div className="bg-secondary">
          <ProductShelf
            title={t.offers}
            products={bundles.slice(0, 5)}
            href="/collections?category=bundle"
          />
        </div>
      )}
      {shelves.slice(0, 2).map(({ brand, products }) => (
        <ProductShelf
          key={brand}
          title={brand}
          products={products}
          href={"/collections/" + brandSlug(brand)}
        />
      ))}
      {!!merch.types.length && (
        <section className="wrap section-block">
          <h2>{t.categories}</h2>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {merch.types.map((c) => (
              <Button key={c} variant="outline" className="h-11" asChild>
                <Link href={"/collections?category=" + c}>{t[c]}</Link>
              </Button>
            ))}
          </div>
        </section>
      )}
      <Brands />
      {shelves.slice(2).map(({ brand, products }) => (
        <ProductShelf
          key={brand}
          title={brand}
          products={products}
          href={"/collections/" + brandSlug(brand)}
        />
      ))}
      <ProductShelf
        title={t.featured}
        products={picks}
        href="/collections?featured=true"
      />
      <ProductShelf title={t.more} products={more} href="/collections" />
      {!!active.length && (
        <section className="wrap section-block">
          <h2>{t.concerns}</h2>
          <div className="flex flex-wrap gap-3">
            {active.map((c) => (
              <Button asChild key={c} variant="outline">
                <Link href={"/collections?concern=" + c}>{t[c]}</Link>
              </Button>
            ))}
          </div>
        </section>
      )}
      {settings.phone && (
        <aside className="wrap py-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-5">
            <strong>{t.advice}</strong>
            <Button asChild variant="outline" className="h-11">
              <a href={"https://wa.me/" + settings.phone}>
                <MessageCircle />
                {t.ask}
              </a>
            </Button>
          </div>
        </aside>
      )}
    </>
  );
}
