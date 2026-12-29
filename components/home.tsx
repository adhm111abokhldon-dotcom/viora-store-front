"use client";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import { BrowseRow } from "./browse-row";
import { Campaigns } from "./campaigns";
import { categoryLabel, brandSlug } from "@/lib/catalog";
import { useShop } from "./shop";
import { Button } from "./ui/button";
import { Photo, ProductShelf } from "./product";

import { Retry } from "./retry";
import { RowPlaceholder, ShelfPlaceholder } from "./loading";
import { Skeleton } from "./ui/skeleton";
function Categories() {
  const { t, merch, items } = useShop();
  if (!merch.types.length) return null;
  return (
    <BrowseRow id="categories" compact title={t.categories} href="/collections">
      {merch.types.map((c) => {
        const item = items?.find((p) => p.category === c && p.images.length);
        return (
          <Link
            key={c}
            href={"/collections?category=" + c}
            className="group flex w-19 flex-col items-center gap-1.5 text-center text-xs font-semibold text-wine sm:w-24 sm:text-sm lg:w-28"
          >
            <span className="grid size-16 place-items-center overflow-hidden rounded-full bg-muted p-1.5 transition-colors group-hover:bg-neutral-hover sm:size-20">
              {item ? (
                <span className="block w-full transition-transform motion-safe:group-hover:scale-[1.03]">
                  <Photo p={item} thumbnail />
                </span>
              ) : (
                <ArrowUpRight className="rtl:-scale-x-100" />
              )}
            </span>
            {categoryLabel(t, c)}
          </Link>
        );
      })}
    </BrowseRow>
  );
}
function Concerns() {
  const {
    t,
    items,
    catalog,
    merch: { active },
  } = useShop();
  if (!active.length && (items || catalog.isError)) return null;
  return (
    <section id="concerns" className="wrap py-4 lg:py-6">
      <div className="grid overflow-hidden rounded-lg bg-secondary md:grid-cols-[35%_1fr]">
        <div className="relative min-h-20 md:min-h-52">
          <Image
            alt=""
            src="/textures.png"
            fill
            sizes="(min-width:768px) 35vw,100vw"
            className="object-cover"
          />
        </div>
        <div className="space-y-4 p-5 md:p-7 lg:p-9">
          <div>
            <p className="eyebrow mb-1">{t.concerns}</p>
            <h2 className="text-xl sm:text-2xl lg:text-3xl">{t.guide}</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {!items && <Skeleton className="h-11 w-full rounded-full" />}
            {active.map((c) => (
              <Link
                key={c}
                href={"/collections?concern=" + c}
                className="group inline-flex min-h-11 items-center gap-2 rounded-full bg-background px-3 text-sm font-medium text-wine transition-colors hover:bg-primary hover:text-primary-foreground sm:px-4"
              >
                {t[c]}
                <ArrowUpRight className="size-4 rtl:-scale-x-100" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
function Brands() {
  const { merch, t } = useShop();
  if (!merch.brands.length) return null;
  return (
    <BrowseRow id="brands" title={t.featuredBrands}>
      {merch.brands.map((brand) => {
        const group = merch.groups.get(brand)!;
        const images = group.filter((p) => p.images.length).slice(0, 2);
        return (
          <Link
            key={brand}
            href={"/collections/" + brandSlug(brand)}
            className="group flex w-39 flex-col-reverse items-center justify-between gap-3 overflow-hidden rounded-lg border bg-secondary p-4 text-center transition-colors hover:bg-neutral-hover sm:w-48 lg:w-56"
          >
            <div className="min-w-0">
              <h3 className="text-sm font-semibold wrap-anywhere text-wine lg:text-lg">
                <bdi>{brand}</bdi>
              </h3>
              <span className="mt-2 flex items-center justify-center gap-2 text-sm text-primary">
                {t.result} ({group.length})
                <ArrowUpRight className="size-4 rtl:-scale-x-100" />
              </span>
            </div>
            <div className="flex shrink-0 justify-center -space-x-4 rtl:space-x-reverse">
              {images.map((p) => (
                <div
                  key={p.id}
                  className="w-20 shrink-0 transition-transform motion-safe:group-hover:scale-[1.03]"
                >
                  <Photo p={p} thumbnail />
                </div>
              ))}
            </div>
          </Link>
        );
      })}
    </BrowseRow>
  );
}
export function Home() {
  const { t, merch, items, settings, catalog } = useShop();
  const { picks, bundles, latest, shelves, best, more } = merch;
  const firstBrand = shelves[0];
  const pair =
    firstBrand &&
    picks.length >= 2 &&
    picks.length + firstBrand.products.length <= 6;
  const featured =
    !picks.length && items?.some((p) => p.isFeatured) ? (
      <div className="wrap py-4">
        <Link
          id="picks"
          href="/collections?featured=true"
          className="flex items-center justify-between rounded-lg bg-secondary p-6 text-wine"
        >
          <h2>{t.featured}</h2>
          <span className="flex items-center gap-2">
            {t.all}
            <ArrowUpRight className="rtl:-scale-x-100" />
          </span>
        </Link>
      </div>
    ) : (
      <ProductShelf
        id="picks"
        title={t.featured}
        products={picks}
        href="/collections?featured=true"
      />
    );
  const spotlights = shelves.map(({ brand, products }) => (
    <ProductShelf
      key={brand}
      title={brand}
      products={products}
      href={"/collections/" + brandSlug(brand)}
    />
  ));
  return (
    <>
      <Campaigns />
      {!items ? (
        catalog.isError ? (
          <Retry />
        ) : (
          <>
            <RowPlaceholder title={t.categories} />
            <ShelfPlaceholder id="new" title={t.latest} />
            <ShelfPlaceholder id="best" title={t.best} />
            <Concerns />
            <RowPlaceholder brands title={t.featuredBrands} />
            <ShelfPlaceholder id="picks" title={t.featured} />
          </>
        )
      ) : !items.length ? (
        <div className="wrap space-y-4 py-10 text-center">
          <h2>{t.none}</h2>
          <Button asChild>
            <Link href="/contact">{t.contact}</Link>
          </Button>
        </div>
      ) : null}
      {items && (
        <>
          <Categories />
          <ProductShelf
            id="new"
            title={t.latest}
            products={latest}
            href="/collections?sort=new"
          />
          <ProductShelf
            id="best"
            title={t.best}
            products={best}
            href="/collections?bestSeller=true"
          />
          <Concerns />
          {!!bundles.length && (
            <div className="bg-secondary">
              <ProductShelf
                id="bundles"
                title={t.offers}
                products={bundles.slice(0, 8)}
                href="/collections?category=bundle"
              />
            </div>
          )}
          <Brands />
          {pair ? (
            <div
              style={{
                gridTemplateColumns:
                  picks.length + "fr " + firstBrand.products.length + "fr",
              }}
              className="lg:wrap lg:grid lg:gap-10 lg:[&>section]:min-w-0 lg:[&>section]:px-0 lg:[&_[data-slot=card]]:flex-1"
            >
              {featured}
              {spotlights[0]}
            </div>
          ) : (
            featured
          )}
          {spotlights.slice(pair ? 1 : 0)}
          <ProductShelf title={t.more} products={more} href="/collections" />
        </>
      )}
      {settings.phone && (
        <aside className="wrap py-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-5">
            <strong>{t.advice}</strong>
            <Button asChild variant="outline">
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
