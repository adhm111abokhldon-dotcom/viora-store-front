"use client";
import Image from "next/image";
import Link from "next/link";
import { useState, useRef, type Ref } from "react";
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
  Truck,
  MessageCircle,
} from "lucide-react";
import { Product, cents, usd, productUrl, brandSlug } from "@/lib/catalog";
import { relatedProducts } from "@/lib/merchandising";
import { useShop } from "./shop";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Card } from "./ui/card";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "./ui/accordion";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "./ui/dialog";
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
          className="object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-105"
          onError={() => fail(src)}
        />
      ) : (
        <span className="flex flex-col items-center gap-2 text-center text-xs text-muted-foreground">
          <ImageOff className="size-5" />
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
        className="size-11"
        aria-label={t.minus}
        disabled={value <= 1}
        onClick={() => change(value - 1)}
      >
        <Minus />
      </Button>
      {value}
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-11"
        aria-label={t.plus}
        onClick={() => change(value + 1)}
      >
        <Plus />
      </Button>
    </div>
  );
}
function Status({ p }: { p: Product }) {
  const { t } = useShop();
  return (
    <Badge variant="secondary" className="bg-transparent px-0 font-normal">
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
function Buy({
  p,
  n = 1,
  done,
}: {
  p: Product;
  n?: number;
  done?: () => void;
}) {
  const { add, t, ready, items } = useShop();
  return (
    <Button
      className="min-h-12 min-w-0 grow gap-1 whitespace-normal px-2! md:gap-2"
      disabled={!p.isAvailable || !ready || !items}
      onClick={() => {
        done?.();
        add(p, n);
      }}
    >
      {p.isAvailable && n === 1 && <ShoppingBag className="size-4" />}
      {p.isAvailable ? t.add : t.sold}
      {n > 1 && <bdi>{usd(cents(p) * n)}</bdi>}
    </Button>
  );
}
function QuickView({ p }: { p: Product }) {
  const { t } = useShop();
  const [open, setOpen] = useState(false);
  const [qty, setQty] = useState(1);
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
          variant="outline"
          className="absolute end-2 top-2 size-11 rounded-full bg-background shadow-sm hover:bg-accent"
          aria-label={t.quick + " · " + p.name}
          title={t.quick}
        >
          <Eye className="size-5" />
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
            <bdi className="text-xl font-bold">{usd(cents(p))}</bdi>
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
          {p.category && <Badge variant="secondary">{t[p.category]}</Badge>}
          <Quantity value={qty} change={setQty} />
          <div className="flex">
            <Buy p={p} n={qty} done={() => setOpen(false)} />
          </div>
          <Link
            href={productUrl(p)}
            onClick={() => setOpen(false)}
            className="flex min-h-10 items-center gap-2 text-sm font-medium text-primary underline"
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
  const { t } = useShop();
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
                variant="outline"
                className="size-11"
                size="icon"
                aria-label={t.previous}
                onClick={() => slide(-1)}
              >
                <ChevronLeft className="rtl:rotate-180" />
              </Button>
              <Button
                variant="outline"
                className="size-11"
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
      {products.map((p) => (
        <Card
          key={p.id}
          className={
            "min-w-0 gap-2 rounded-none border-0 bg-transparent py-0 shadow-none " +
            (rail
              ? "shelf-item shrink-0 snap-start sm:w-56 lg:w-auto lg:min-w-0"
              : "")
          }
        >
          <div className="relative">
            <Link
              className="group block"
              href={productUrl(p)}
              aria-label={p.name}
            >
              <Photo p={p} card />
            </Link>
            <QuickView p={p} />
          </div>
          <Link
            className="grow space-y-1 pt-1 hover:underline"
            title={p.name}
            href={productUrl(p)}
          >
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
            <bdi className="font-bold text-wine tabular-nums">
              {usd(cents(p))}
            </bdi>
            <Status p={p} />
          </div>
          <div className="flex">
            <Buy p={p} />
          </div>
        </Card>
      ))}
    </div>
  );
}
export function Detail({ p }: { p: Product }) {
  const { t, items, settings, lang } = useShop();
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
        select((i) => (i + step + p.images.length) % p.images.length);
      }
    },
  };
  const [index, select] = useState(0);
  const [n, set] = useState(1);
  const related = relatedProducts(items ?? [], p);
  return (
    <>
      <div className="grid items-start gap-6 md:grid-cols-2 md:gap-8 xl:gap-16">
        <div className="relative mx-auto w-full min-w-0 max-w-lg lg:sticky lg:top-26">
          <Dialog>
            <DialogTrigger
              {...swipe}
              disabled={!p.images.length}
              aria-label={t.zoom}
              className="relative block w-full enabled:cursor-zoom-in"
            >
              <Photo p={p} index={index} large />
              {!!p.images.length && (
                <Expand className="absolute end-5 bottom-5 size-10 rounded-full bg-background p-2 shadow-sm" />
              )}
            </DialogTrigger>
            <DialogContent
              closeLabel={t.close}
              className="max-h-9/10 overflow-auto sm:max-w-2xl"
              aria-describedby={undefined}
            >
              <DialogTitle className="pe-6 text-start wrap-anywhere">
                {p.name}
              </DialogTitle>
              <div {...swipe}>
                <Photo p={p} index={index} large />
              </div>
              {p.images.length > 1 && (
                <div className="flex items-center justify-center gap-4">
                  <Button
                    variant="outline"
                    onClick={() =>
                      select((index + p.images.length - 1) % p.images.length)
                    }
                  >
                    {t.previous}
                  </Button>
                  <bdi aria-live="polite">
                    {index + 1}/{p.images.length}
                  </bdi>
                  <Button
                    variant="outline"
                    onClick={() => select((index + 1) % p.images.length)}
                  >
                    {t.next}
                  </Button>
                </div>
              )}
            </DialogContent>
          </Dialog>
          {p.images.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-auto">
              <Button
                size="icon"
                variant="outline"
                className="absolute start-2 top-1/3 size-11"
                aria-label={t.previous}
                onClick={() =>
                  select((index + p.images.length - 1) % p.images.length)
                }
              >
                <ChevronLeft className="rtl:rotate-180" />
              </Button>
              <Button
                size="icon"
                variant="outline"
                className="absolute end-2 top-1/3 size-11"
                aria-label={t.next}
                onClick={() => select((index + 1) % p.images.length)}
              >
                <ChevronRight className="rtl:rotate-180" />
              </Button>
              {p.images.map((src, i) => (
                <button
                  key={src + i}
                  aria-pressed={i === index}
                  aria-label={p.name + " " + (i + 1)}
                  className="w-16 shrink-0 rounded-lg border aria-pressed:border-primary"
                  onClick={() => select(i)}
                >
                  <Photo p={p} index={i} thumbnail />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="flex min-w-0 flex-col gap-3 wrap-anywhere lg:gap-4">
          {p.brand && (
            <Link
              className="eyebrow self-start"
              href={"/collections/" + brandSlug(p.brand)}
            >
              {p.brand}
            </Link>
          )}
          <h1 className="wrap-anywhere text-2xl lg:text-4xl">
            <bdi>{p.name}</bdi>
          </h1>
          <div className="flex flex-wrap items-center gap-5">
            <bdi className="text-2xl font-bold text-primary">
              {usd(cents(p))}
            </bdi>
            {p.size && (
              <bdi>
                {p.size} {p.sizeUnit}
              </bdi>
            )}
            <Status p={p} />
          </div>
          <div className="purchase-bar fixed inset-x-0 bottom-0 z-20 flex items-center gap-3 border-t bg-background px-4 pt-4 shadow-lift md:static md:border-0 md:p-0 md:shadow-none">
            <Quantity value={n} change={set} />
            <Buy p={p} n={n} />
          </div>
          {!p.isAvailable && (
            <Button asChild variant="outline">
              <Link href="/collections?stock=in">{t.shop}</Link>
            </Button>
          )}{" "}
          {p.shortDescription && (
            <p className="leading-relaxed text-muted-foreground">
              <bdi>{p.shortDescription}</bdi>
            </p>
          )}
          <div className="space-y-3 rounded-md bg-secondary p-4 text-sm">
            <div className="flex items-center gap-3">
              <Truck className="size-5 shrink-0" />
              {t.timing}
            </div>
            {settings.phone && (
              <a
                href={
                  "https://wa.me/" +
                  settings.phone +
                  "?text=" +
                  encodeURIComponent(t.chat + " — " + p.name)
                }
                className="flex items-center gap-3 font-semibold text-primary"
              >
                <MessageCircle className="size-5" />
                {t.chat}
              </a>
            )}
          </div>
          {(p.category || p.skinConcerns.length > 0) && (
            <div className="flex flex-wrap gap-2">
              {p.category && (
                <Link
                  className="inline-flex min-h-11 items-center rounded-md bg-muted px-3 text-sm text-primary hover:bg-accent"
                  href={"/collections?category=" + p.category}
                >
                  {t[p.category]}
                </Link>
              )}
              {p.skinConcerns.map((c) => (
                <Link
                  key={c}
                  className="inline-flex min-h-11 items-center rounded-md bg-muted px-3 text-sm text-primary hover:bg-accent"
                  href={"/collections?concern=" + c}
                >
                  {t[c]}
                </Link>
              ))}
            </div>
          )}
          <Accordion type="multiple">
            {(
              [
                "description",
                "benefits",
                "ingredients",
                "howToUse",
                "delivery",
              ] as const
            ).map((k) => {
              const value = k === "delivery" ? t.fee : p[k];
              return value?.trim() ? (
                <AccordionItem key={k} value={k}>
                  <AccordionTrigger className="py-5 text-base font-semibold">
                    {t[k]}
                  </AccordionTrigger>
                  <AccordionContent className="whitespace-pre-line leading-7">
                    <div dir="auto">{value}</div>
                  </AccordionContent>
                </AccordionItem>
              ) : null;
            })}
          </Accordion>
        </div>
      </div>
      <ProductShelf title={t.related} href="/collections" products={related} />
    </>
  );
}
