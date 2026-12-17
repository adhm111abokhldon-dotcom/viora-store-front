"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  Minus,
  Plus,
  Expand,
  ImageOff,
  ShoppingBag,
  Truck,
  MessageCircle,
} from "lucide-react";
import { Product, cents, usd, productUrl, brandSlug } from "@/lib/catalog";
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
}: {
  p: Product;
  index?: number;
  large?: boolean;
}) {
  const { t } = useShop();
  const src = p.images[index];
  const [failed, fail] = useState("");
  return (
    <span className="relative grid aspect-square w-full place-items-center overflow-hidden rounded-md bg-muted">
      {src && failed !== src ? (
        <Image
          fill
          src={src}
          alt={p.name}
          unoptimized={!src.startsWith("https://res.cloudinary.com/")}
          sizes={
            large
              ? "(max-width: 768px) 100vw, 55vw"
              : "(max-width: 768px) 50vw, 25vw"
          }
          className="object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-105"
          onError={() => fail(src)}
        />
      ) : (
        <span className="flex flex-col items-center gap-2 text-center text-xs text-muted-foreground">
          <ImageOff className="size-5" />
          {large && t.photo}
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
        className="size-10"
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
        className="size-10"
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
function Buy({ p, n = 1 }: { p: Product; n?: number }) {
  const { add, t, ready, items } = useShop();
  return (
    <Button
      className="min-h-12 min-w-0 grow gap-1 whitespace-normal px-2! md:gap-2"
      disabled={!p.isAvailable || !ready || !items}
      onClick={() => add(p, n)}
    >
      {p.isAvailable && n === 1 && <ShoppingBag className="size-4" />}
      {p.isAvailable ? t.add : t.sold}
      {n > 1 && <bdi>{usd(cents(p) * n)}</bdi>}
    </Button>
  );
}
export function Grid({
  products,
  rail = false,
  compact = false,
}: {
  products: Product[];
  rail?: boolean;
  compact?: boolean;
}) {
  return (
    <div
      className={
        compact
          ? "grid gap-5 lg:grid-cols-2"
          : rail
            ? "rail"
            : "grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6"
      }
    >
      {products.map((p) => (
        <Card
          key={p.id}
          className={
            compact
              ? "grid grid-cols-2 items-center gap-4 rounded-md border-0 bg-muted p-3 shadow-none md:p-5"
              : "min-w-0 snap-start gap-2 rounded-none border-0 bg-transparent py-0 shadow-none in-[.rail]:w-3/5 in-[.rail]:shrink-0 md:in-[.rail]:w-1/3 lg:in-[.rail]:w-auto"
          }
        >
          <Link
            className="group block"
            href={productUrl(p)}
            aria-label={p.name}
          >
            <Photo p={p} />
          </Link>
          <div className="flex min-w-0 grow flex-col gap-3">
            <Link
              className="group grow space-y-2 hover:underline"
              href={productUrl(p)}
            >
              {p.brand && (
                <div className="eyebrow mt-4 truncate">{p.brand}</div>
              )}
              <h3 className="line-clamp-2 text-start text-sm font-medium wrap-anywhere md:text-base">
                <bdi>{p.name}</bdi>
              </h3>
            </Link>
            <div className="flex flex-wrap items-center justify-between gap-1">
              <bdi className="font-bold tabular-nums">{usd(cents(p))}</bdi>
              <Status p={p} />
            </div>
            <div className="flex">
              <Buy p={p} />
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
export function Detail({ p }: { p: Product }) {
  const { t, items, settings } = useShop();
  const [index, select] = useState(0);
  const [n, set] = useState(1);
  const related = items
    ?.filter((x) => x.id !== p.id)
    .sort(
      (a, b) =>
        Number(!!p.brand && b.brand === p.brand) -
          Number(!!p.brand && a.brand === p.brand) ||
        Number(b.isAvailable) - Number(a.isAvailable),
    )
    .slice(0, 4);
  return (
    <>
      <div className="grid items-start gap-6 md:grid-cols-2 md:gap-8 xl:gap-16">
        <div className="min-w-0 lg:sticky lg:top-26">
          <Dialog>
            <DialogTrigger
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
              <DialogTitle>{p.name}</DialogTitle>
              <Photo p={p} index={index} large />
            </DialogContent>
          </Dialog>
          {p.images.length > 1 && (
            <div className="mt-3 flex gap-3 overflow-auto">
              {p.images.map((src, i) => (
                <button
                  key={src + i}
                  aria-pressed={i === index}
                  aria-label={p.name + " " + (i + 1)}
                  className="w-16 shrink-0 rounded-lg border aria-pressed:border-primary"
                  onClick={() => select(i)}
                >
                  <Photo p={p} index={i} />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="flex min-w-0 flex-col gap-5 wrap-anywhere">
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
          {p.shortDescription && (
            <p className="leading-relaxed text-muted-foreground">
              <bdi>{p.shortDescription}</bdi>
            </p>
          )}
          <div className="purchase-bar fixed inset-x-0 bottom-0 z-20 flex items-center gap-3 border-t bg-background px-4 pt-4 shadow-lift md:static md:border-0 md:p-0 md:shadow-none">
            <Quantity value={n} change={set} />
            <Buy p={p} n={n} />
          </div>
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
              return value ? (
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
      {!!related?.length && (
        <section className="mt-16 space-y-7">
          <h2>{t.related}</h2>
          <Grid products={related} rail />
        </section>
      )}
    </>
  );
}
