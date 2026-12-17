"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Minus, Plus, Expand, ImageOff } from "lucide-react";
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
    <span className="relative grid aspect-square w-full place-items-center overflow-hidden rounded-lg bg-muted">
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
        <ImageOff
          aria-label={t.photo}
          className="size-8 text-muted-foreground"
        />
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
      className="inline-flex items-center gap-2 rounded-full border bg-background"
    >
      <Button
        type="button"
        variant="ghost"
        size="icon"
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
            ? "size-1.5 rounded-full bg-primary"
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
      className="h-11 grow rounded-full"
      disabled={!p.isAvailable || !ready || !items}
      onClick={() => add(p, n)}
    >
      {p.isAvailable ? t.add : t.sold}
      {n > 1 && <bdi>{usd(cents(p) * n)}</bdi>}
    </Button>
  );
}
export function Grid({ products }: { products: Product[] }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
      {products.map((p) => (
        <Card
          key={p.id}
          className="gap-3 border-0 bg-transparent py-0 shadow-none"
        >
          <Link className="group grow space-y-2" href={productUrl(p)}>
            <Photo p={p} />
            <div className="eyebrow mt-4">{p.brand}</div>
            <h3 dir="auto" className="font-medium">
              {p.name}
            </h3>
          </Link>
          <div className="flex flex-wrap items-center justify-between gap-1">
            <bdi>{usd(cents(p))}</bdi>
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
  const { t, items } = useShop();
  const [index, select] = useState(0);
  const [n, set] = useState(1);
  const related = items
    ?.filter((x) => x.id !== p.id)
    .sort((a, b) => Number(b.brand === p.brand) - Number(a.brand === p.brand))
    .slice(0, 4);
  return (
    <>
      <div className="grid gap-7 md:grid-cols-2 md:gap-16">
        <div>
          <Dialog>
            <DialogTrigger
              disabled={!p.images.length}
              aria-label={t.zoom}
              className="relative block w-full"
            >
              <Photo p={p} index={index} large />
              {!!p.images.length && (
                <Expand className="absolute end-5 bottom-5" />
              )}
            </DialogTrigger>
            <DialogContent
              closeLabel={t.close}
              className="sm:max-w-2xl"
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
                  className="w-16 shrink-0 rounded-lg border aria-pressed:border-primary"
                  onClick={() => select(i)}
                >
                  <Photo p={p} index={i} />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="space-y-5">
          {p.brand && (
            <Link
              className="eyebrow"
              href={"/collections/" + brandSlug(p.brand)}
            >
              {p.brand}
            </Link>
          )}
          <h1 dir="auto">{p.name}</h1>
          <div className="flex flex-wrap items-center gap-5">
            <bdi className="text-xl">{usd(cents(p))}</bdi>
            {p.size && (
              <bdi>
                {p.size} {p.sizeUnit}
              </bdi>
            )}
            <Status p={p} />
          </div>
          <p dir="auto">{p.shortDescription}</p>
          <div className="fixed inset-x-0 bottom-0 z-20 flex gap-3 border-t bg-background p-4 md:static md:border-0 md:p-0">
            <Quantity value={n} change={set} />
            <Buy p={p} n={n} />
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
                  <AccordionTrigger>{t[k]}</AccordionTrigger>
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
          <Grid products={related} />
        </section>
      )}
    </>
  );
}
