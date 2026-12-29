"use client";
import { Retry } from "./retry";
import { ShelfPlaceholder } from "./loading";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useLayoutEffect, useState, useRef, type Ref } from "react";
import {
  ArrowRight,
  Eye,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  Expand,
  ImageOff,
  ShoppingBag,
  Check,
  Truck,
  MessageCircle,
} from "lucide-react";
import {
  categoryLabel,
  Product,
  cents,
  regularCents,
  discount,
  usd,
  productUrl,
  brandSlug,
} from "@/lib/catalog";
import { relatedProducts } from "@/lib/merchandising";
import { cn } from "@/lib/utils";
import { useShop } from "./shop";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Card } from "./ui/card";
import { BrowseRow } from "./browse-row";
import { ProductContent } from "./product-content";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "./ui/dialog";
export function Price({ p, className }: { p: Product; className?: string }) {
  const percent = discount(p.discountPercentage);
  const amount = (
    <bdi
      dir="ltr"
      className={cn(
        className ?? "font-semibold text-foreground tabular-nums",
        percent && "text-sale",
      )}
    >
      {usd(cents(p))}
    </bdi>
  );
  if (!percent) return amount;
  return (
    <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
      {amount}
      <del className="text-xs text-muted-foreground">
        <bdi dir="ltr">{usd(regularCents(p))}</bdi>
      </del>
      <bdi
        dir="ltr"
        className="rounded-sm bg-sale px-1.5 py-0.5 text-xs font-semibold text-sale-foreground"
      >
        -{percent}%
      </bdi>
    </span>
  );
}
function Savings({ p }: { p: Product }) {
  const { t } = useShop();
  const saved = regularCents(p) - cents(p);
  if (saved <= 0) return null;
  return (
    <span className="text-sm whitespace-nowrap text-success">
      {t.youSave} <bdi dir="ltr">{usd(saved)}</bdi>
    </span>
  );
}
export function Photo({
  p,
  index = 0,
  large = false,
  thumbnail = false,
  card = false,
}: {
  p: Product;
  index?: number;
  large?: boolean;
  thumbnail?: boolean;
  card?: boolean;
}) {
  const { t } = useShop();
  const src = p.images[index];
  const [loaded, reveal] = useState("");
  const [failed, fail] = useState("");
  return (
    <span
      className={
        "relative grid aspect-square w-full place-items-center overflow-hidden rounded-md " +
        (thumbnail ? "bg-transparent" : card ? "max-h-72 bg-muted" : "bg-muted")
      }
    >
      {src && failed !== src ? (
        <Image
          key={src}
          fill
          src={src}
          alt={p.name}
          unoptimized={!src.startsWith("https://res.cloudinary.com/")}
          sizes={
            thumbnail
              ? "96px"
              : large
                ? "(max-width: 768px) 100vw, 55vw"
                : "(max-width: 640px) 50vw, (max-width: 1023px) 225px, (min-width: 1280px) 20vw, 25vw"
          }
          className="product-image object-contain mix-blend-multiply"
          data-loaded={loaded === src}
          onLoad={() => reveal(src)}
          onError={() => fail(src)}
        />
      ) : (
        <span className="flex flex-col items-center gap-2 text-center text-xs text-muted-foreground">
          <ImageOff aria-label={t.photo} className="size-5" />
          {(large || card) && t.photo}
        </span>
      )}
    </span>
  );
}
export function Quantity({
  value,
  change,
}: {
  value: number;
  change: (n: number) => void;
}) {
  const { t } = useShop();
  return (
    <div
      role="group"
      aria-label={t.quantity}
      className="inline-flex items-center gap-2 rounded-md border bg-background"
    >
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={t.minus}
        disabled={value <= 1}
        onClick={() => change(value - 1)}
      >
        <Minus className="size-5" />
      </Button>
      <span aria-live="polite" className="min-w-4 text-center tabular-nums">
        {value}
      </span>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={t.plus}
        onClick={() => change(value + 1)}
      >
        <Plus className="size-5" />
      </Button>
    </div>
  );
}
function Status({ p }: { p: Product }) {
  const { t } = useShop();
  return (
    <Badge
      variant="secondary"
      className={cn(
        "bg-transparent px-0 font-normal",
        p.isAvailable && "text-success",
      )}
    >
      <span
        className={
          p.isAvailable
            ? "size-2 rounded-full bg-success"
            : "size-1.5 rounded-full bg-muted-foreground"
        }
      />
      {p.isAvailable ? t.available : t.sold}
    </Badge>
  );
}
function useInCart(p: Product) {
  const { rows } = useShop();
  return rows.some((row) => row.id === p.id);
}
function Buy({
  p,
  n = 1,
  done,
  sticky = false,
}: {
  sticky?: boolean;
  p: Product;
  n?: number;
  done?: () => void;
}) {
  const { add, t, ready } = useShop();
  const inCart = useInCart(p) && p.isAvailable;
  return (
    <Button
      className="min-h-12 min-w-0 grow gap-1 whitespace-normal px-2! md:gap-2"
      aria-busy={!ready}
      variant={inCart ? "secondary" : "default"}
      disabled={inCart || !p.isAvailable || !ready}
      onClick={() => {
        done?.();
        add(p, n);
      }}
    >
      {inCart ? (
        <>
          <Check aria-hidden="true" />
          {t.inCart}
        </>
      ) : (
        <>
          {p.isAvailable && n === 1 && (
            <ShoppingBag
              className={sticky ? "hidden size-4 md:block" : "size-4"}
            />
          )}
          {p.isAvailable ? t.add : t.sold}
          {sticky && n === 1 && !discount(p.discountPercentage) && (
            <bdi aria-hidden="true" className="md:hidden">
              {usd(cents(p))}
            </bdi>
          )}
          {n > 1 && <bdi>{usd(cents(p) * n)}</bdi>}
        </>
      )}
    </Button>
  );
}
function QuickView({ p }: { p: Product }) {
  const { t } = useShop();
  const [open, setOpen] = useState(false);
  const [qty, setQty] = useState(1);
  const inCart = useInCart(p);
  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (v) setQty(1);
      }}
    >
      <DialogTrigger asChild>
        <Button
          variant="utility"
          size="icon"
          className="absolute end-2 top-2"
          aria-label={t.quick + " · " + p.name}
          title={t.quick}
        >
          <Eye />
        </Button>
      </DialogTrigger>
      <DialogContent
        closeLabel={t.close}
        aria-describedby={undefined}
        className="max-h-9/10 overflow-y-auto p-5 sm:max-w-3xl sm:grid-cols-2 sm:items-center sm:p-8"
      >
        <div className="mx-auto w-3/5 sm:w-full">
          <Photo p={p} large />
        </div>
        <div className="min-w-0 space-y-3">
          {p.brand && <p className="eyebrow">{p.brand}</p>}
          <DialogTitle className="text-start text-xl leading-snug wrap-anywhere">
            <bdi>{p.name}</bdi>
          </DialogTitle>
          <div className="flex flex-wrap items-center gap-3">
            <Price p={p} className="text-xl font-bold" />
            <Savings p={p} />
            <Status p={p} />
            {p.size && (
              <bdi>
                {p.size} {p.sizeUnit}
              </bdi>
            )}
          </div>
          {p.shortDescription && (
            <p className="line-clamp-3 text-sm text-muted-foreground">
              <bdi>{p.shortDescription}</bdi>
            </p>
          )}
          {p.category && (
            <Badge variant="secondary">{categoryLabel(t, p.category)}</Badge>
          )}
          {!inCart && p.isAvailable && <Quantity value={qty} change={setQty} />}
          <div className="flex">
            <Buy p={p} n={qty} done={() => setOpen(false)} />
          </div>
          <Link
            href={productUrl(p)}
            onClick={() => setOpen(false)}
            className="flex min-h-11 items-center gap-2 text-sm font-medium text-primary underline"
          >
            {t.full}
            <ArrowRight className="size-4 rtl:rotate-180" />
          </Link>
        </div>
      </DialogContent>
    </Dialog>
  );
}
export function ProductShelf({
  title,
  subtitle,
  products,
  href,
  id,
}: {
  title: string;
  subtitle?: string;
  products: Product[];
  href: string;
  id?: string;
}) {
  const { t, home } = useShop();
  const railRef = useRef<HTMLDivElement>(null);
  function slide(step: number) {
    const row = railRef.current;
    if (row)
      row.scrollBy({
        left:
          step *
          (row.clientWidth + parseFloat(getComputedStyle(row).columnGap)) *
          (row.matches(":dir(rtl)") ? -1 : 1),
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
  }
  if (!products.length) return null;
  if (home)
    return (
      <BrowseRow title={title} href={href} id={id}>
        <ProductCards products={products} rail="home" />
      </BrowseRow>
    );
  return (
    <section id={id} className="wrap section-block">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-xl wrap-anywhere sm:text-2xl lg:text-3xl">
            <bdi>{title}</bdi>
          </h2>
          {subtitle && (
            <p className="text-sm text-muted-foreground">{subtitle}</p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {products.length > 2 && (
            <div className="flex gap-1 lg:hidden">
              <Button
                variant="utility"
                size="icon"
                aria-label={t.previous}
                onClick={() => slide(-1)}
              >
                <ChevronLeft className="rtl:rotate-180" />
              </Button>
              <Button
                variant="utility"
                size="icon"
                aria-label={t.next}
                onClick={() => slide(1)}
              >
                <ChevronRight className="rtl:rotate-180" />
              </Button>
            </div>
          )}
          <Link
            href={href}
            className="ms-2 flex min-h-11 shrink-0 items-center gap-2 text-sm font-semibold text-primary hover:underline"
          >
            {t.all}
            <ArrowRight className="hidden size-4 sm:block rtl:rotate-180" />
          </Link>
        </div>
      </div>
      <Grid products={products} rail railRef={railRef} />
    </section>
  );
}
export function Grid({
  products,
  rail = false,
  railRef,
}: {
  products: Product[];
  rail?: boolean;
  railRef?: Ref<HTMLDivElement>;
}) {
  const layout =
    products.length === 3
      ? "lg:grid-cols-3"
      : products.length >= 5
        ? "lg:grid-cols-5"
        : "lg:grid-cols-4";
  return (
    <div
      ref={railRef}
      className={
        rail
          ? "rail " + layout
          : "grid grid-cols-2 gap-x-3 gap-y-7 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-5 xl:grid-cols-5"
      }
    >
      <ProductCards products={products} rail={rail} />
    </div>
  );
}
function ProductCards({
  products,
  rail,
}: {
  products: Product[];
  rail: boolean | "home";
}) {
  return products.map((p) => (
    <Card
      key={p.id}
      className={
        "product-card min-w-0 gap-2 rounded-none border-0 bg-transparent py-0 shadow-none " +
        (rail === "home"
          ? "w-[calc(46%_-_12px)] sm:w-[calc(31%_-_12px)] lg:w-[calc(23%_-_20px)] xl:w-[calc(21.5%_-_20px)]"
          : rail
            ? "shelf-item shrink-0 snap-start sm:w-56 lg:w-auto lg:min-w-0"
            : "")
      }
    >
      <div className="relative">
        <Link className="block" href={productUrl(p)} aria-label={p.name}>
          <Photo p={p} card />
        </Link>
        <QuickView p={p} />
      </div>
      <Link className="grow space-y-1 pt-1" title={p.name} href={productUrl(p)}>
        <div className="flex min-h-5 items-center justify-between gap-1">
          <span className="eyebrow truncate">{p.brand}</span>
          {p.size &&
            !p.name
              .toLowerCase()
              .replaceAll(" ", "")
              .includes(
                (String(p.size) + (p.sizeUnit ?? "")).toLowerCase(),
              ) && (
              <bdi className="shrink-0 text-xs text-muted-foreground">
                {p.size} {p.sizeUnit}
              </bdi>
            )}
        </div>
        <h3 className="line-clamp-2 min-h-11 text-sm font-medium leading-5.5 wrap-anywhere lg:text-base lg:leading-5.5">
          <bdi>{p.name}</bdi>
        </h3>
      </Link>
      <div className="flex flex-wrap items-center justify-between gap-1">
        <Price p={p} className="font-bold text-wine tabular-nums" />
        <Status p={p} />
      </div>
      <div className="flex">
        <Buy p={p} />
      </div>
    </Card>
  ));
}
function Gallery({ p }: { p: Product }) {
  const { t, lang } = useShop();
  const [zoomed, zoom] = useState(false);
  const [index, select] = useState(0);
  const viewport = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const box = viewport.current;
    if (!box || !zoomed) return;
    box.scrollLeft =
      ((box.scrollWidth - box.clientWidth) / 2) * (lang === "ar" ? -1 : 1);
    box.scrollTop = (box.scrollHeight - box.clientHeight) / 2;
  }, [zoomed, lang]);

  function move(step: number) {
    zoom(false);
    select((i) => (i + step + p.images.length) % p.images.length);
  }

  function navigate(e: React.KeyboardEvent) {
    if (zoomed || p.images.length < 2 || e.altKey || e.ctrlKey || e.metaKey)
      return;
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    move((e.key === "ArrowRight" ? 1 : -1) * (lang === "ar" ? -1 : 1));
  }

  const thumbs = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = thumbs.current;
    const active = row?.querySelector<HTMLButtonElement>("[aria-pressed=true]");
    if (row && active)
      row.scrollLeft +=
        active.getBoundingClientRect().left -
        row.getBoundingClientRect().left -
        (row.clientWidth - active.offsetWidth) / 2;
  }, [index]);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const swipe = {
    onTouchStart: (e: React.TouchEvent) => {
      const point = e.touches[0];
      touch.current =
        e.touches.length === 1 ? { x: point.clientX, y: point.clientY } : null;
    },
    onTouchEnd: (e: React.TouchEvent) => {
      if (!touch.current || p.images.length < 2) return;
      const point = e.changedTouches[0],
        dx = point.clientX - touch.current.x,
        dy = point.clientY - touch.current.y;
      touch.current = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        const step = (dx < 0 ? 1 : -1) * (lang === "ar" ? -1 : 1);
        move(step);
      }
    },
  };
  return (
    <div className="mx-auto w-full min-w-0 max-w-72 sm:max-w-sm lg:max-w-md xl:max-w-lg">
      <Dialog onOpenChange={() => zoom(false)}>
        <DialogTrigger
          {...swipe}
          onKeyDown={navigate}
          disabled={!p.images.length}
          aria-label={t.zoom}
          className="gallery-zoom relative block w-full touch-pan-y touch-pinch-zoom enabled:cursor-zoom-in"
        >
          <Photo p={p} index={index} large />
          {!!p.images.length && (
            <Expand className="absolute end-2 bottom-2 size-11 rounded-full bg-background p-2 shadow-sm" />
          )}
        </DialogTrigger>
        <DialogContent
          closeLabel={t.close}
          onKeyDown={navigate}
          className="max-h-9/10 overflow-auto p-4 sm:max-w-3xl"
          aria-describedby={undefined}
        >
          <DialogTitle className="flex min-h-11 items-center pe-12 text-start wrap-anywhere">
            {p.name}
          </DialogTitle>
          <div
            ref={viewport}
            className="mx-auto aspect-square w-full max-w-[65dvh] min-w-0 overflow-auto"
            {...(zoomed ? {} : swipe)}
          >
            <button
              type="button"
              aria-label={zoomed ? t.zoomOut : t.zoom}
              onClick={() => zoom(!zoomed)}
              className={
                zoomed
                  ? "block w-[200%] cursor-zoom-out"
                  : "block w-full cursor-zoom-in"
              }
            >
              <Photo p={p} index={index} large />
            </button>
          </div>
          {p.images.length > 1 && (
            <div className="flex items-center justify-center gap-4">
              <Button
                variant="utility"
                className="min-h-11"
                onClick={() => move(-1)}
              >
                {t.previous}
              </Button>
              <bdi aria-live="polite">
                {index + 1}/{p.images.length}
              </bdi>
              <Button
                variant="utility"
                className="min-h-11"
                onClick={() => move(1)}
              >
                {t.next}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
      {p.images.length > 1 && (
        <div className="mt-3 flex items-center gap-2">
          <Button
            size="icon"
            variant="utility"
            aria-label={t.previous}
            onClick={() => move(-1)}
          >
            <ChevronLeft className="rtl:rotate-180" />
          </Button>
          <div
            ref={thumbs}
            className="flex min-w-0 grow gap-2 overflow-x-auto p-1"
          >
            {p.images.map((src, i) => (
              <button
                key={src + i}
                aria-pressed={i === index}
                aria-label={p.name + " " + (i + 1)}
                className="w-14 shrink-0 rounded-md border transition-colors hover:border-primary/60 bg-muted p-1 aria-pressed:border-accent aria-pressed:ring-2 aria-pressed:ring-accent/30"
                onClick={() => select(i)}
              >
                <Photo p={p} index={i} thumbnail />
              </button>
            ))}
          </div>
          <Button
            size="icon"
            variant="utility"
            aria-label={t.next}
            onClick={() => move(1)}
          >
            <ChevronRight className="rtl:rotate-180" />
          </Button>
        </div>
      )}
    </div>
  );
}

function Purchase({ p }: { p: Product }) {
  const { drawer } = useShop();
  const [n, set] = useState(1);
  const anchor = useRef<HTMLDivElement>(null);
  const [outside, pin] = useState(false);
  useEffect(() => {
    const node = anchor.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => pin(entry.intersectionRatio < 0.9),
      { threshold: 0.9, rootMargin: "-64px 0px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const canAdd = !useInCart(p) && p.isAvailable;
  const sticky = outside && !drawer && canAdd;
  return (
    <div ref={anchor} className="min-h-12">
      <div
        data-purchase={sticky ? "sticky" : undefined}
        className={
          "flex items-center gap-3 " +
          (sticky
            ? "max-md:flex-wrap max-md:purchase-bar max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-20 max-md:border-t max-md:bg-background max-md:px-4 max-md:pt-3 max-md:shadow-lift"
            : "")
        }
      >
        {sticky && n === 1 && !!discount(p.discountPercentage) && (
          <div className="w-full md:hidden">
            <Price p={p} />
          </div>
        )}
        {canAdd && <Quantity value={n} change={set} />}
        <Buy p={p} n={n} sticky={sticky} />
      </div>
    </div>
  );
}
export function Detail({ p }: { p: Product }) {
  const { t, items, settings, catalog } = useShop();
  const related = relatedProducts(items ?? [], p);
  return (
    <>
      <div className="mx-auto grid max-w-6xl items-center gap-4 pb-2 md:grid-cols-2 md:gap-8 xl:gap-14">
        <Gallery p={p} />
        <div className="flex min-w-0 flex-col gap-3 wrap-anywhere lg:gap-4">
          {p.brand && (
            <Link
              className="eyebrow self-start"
              href={"/collections/" + brandSlug(p.brand)}
            >
              {p.brand}
            </Link>
          )}
          <h1 className="text-xl leading-tight font-semibold lg:text-3xl xl:text-4xl">
            <bdi>{p.name}</bdi>
          </h1>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <Price
              p={p}
              className="text-2xl font-bold text-primary tabular-nums md:text-3xl"
            />
            <Savings p={p} />
            {p.size && (
              <bdi className="border-s ps-4 text-sm text-muted-foreground">
                {p.size} {p.sizeUnit}
              </bdi>
            )}
            <Status p={p} />
          </div>
          {p.shortDescription?.trim() && (
            <p className="max-w-prose text-sm leading-6 whitespace-pre-line text-muted-foreground lg:text-base lg:leading-7">
              <bdi>{p.shortDescription.trim()}</bdi>
            </p>
          )}
          <Purchase p={p} />
          {!p.isAvailable && (
            <Button asChild variant="outline">
              <Link href="/collections?stock=in">{t.shop}</Link>
            </Button>
          )}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t pt-3 text-sm text-muted-foreground">
            <Link
              href="/shipping"
              className="flex min-h-11 items-center gap-2 hover:underline"
            >
              <Truck className="size-5 shrink-0" />
              <span>
                {t.local}
                <span className="block text-xs">{t.fee}</span>
              </span>
            </Link>
            {settings.phone && (
              <a
                href={
                  "https://wa.me/" +
                  settings.phone +
                  "?text=" +
                  encodeURIComponent(t.chat + " — " + p.name)
                }
                className="flex min-h-11 items-center gap-2 font-semibold text-primary hover:underline"
              >
                <MessageCircle className="size-5" />
                {t.chat}
              </a>
            )}
          </div>
        </div>
      </div>
      <ProductContent p={p} />
      {items ? (
        <ProductShelf
          title={t.related}
          href="/collections"
          products={related}
        />
      ) : catalog.isError ? (
        <Retry />
      ) : (
        <ShelfPlaceholder title={t.related} />
      )}
    </>
  );
}
