"use client";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Truck,
  MessageCircle,
  ShoppingBag,
  Headphones,
  RefreshCw,
} from "lucide-react";
import { concerns } from "@/lib/merchandising";
import { brandSlug } from "@/lib/catalog";
import { useShop } from "./shop";
import { Button } from "./ui/button";
import { Grid, Photo } from "./product";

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
  const { t, merch, settings } = useShop();
  const picks = merch.picks.length > 0;
  return (
    <section className="relative isolate bg-rosewash">
      <div className="relative aspect-video md:absolute md:inset-0 md:-z-10 md:aspect-auto">
        <Image
          alt=""
          preload
          src="/beauty.png"
          fill
          sizes="100vw"
          className="portrait object-cover rtl:-scale-x-100"
        />
      </div>
      <div className="wrap flex flex-col items-center justify-center py-7 text-center md:min-h-88 md:items-start md:py-10 md:text-start lg:min-h-104 xl:min-h-120">
        <div className="eyebrow mb-3 flex items-center gap-3 text-primary before:h-px before:w-8 before:bg-current">
          {t.intro}
        </div>
        <h1 className="campaign">
          {t.hero}
          <br />
          <em className="font-serif text-primary">{t.accent}</em>
        </h1>
        <p className="mt-3 max-w-xs text-sm leading-relaxed md:w-2/5 lg:max-w-sm lg:text-base">
          {t.lead}
        </p>
        <div className="mt-5 flex items-center gap-5 lg:mt-7 lg:gap-8">
          <Button asChild className="cta">
            <Link href={picks ? "/#picks" : "/collections"}>
              {picks ? t.picks : t.shop}
              <ArrowRight className="ms-2 rtl:rotate-180" />
            </Link>
          </Button>
          {(picks || merch.active.length > 0 || settings.phone) && (
            <Link
              className="border-b border-current py-1 text-sm font-semibold text-primary"
              href={picks ? "/collections" : "/#concerns"}
            >
              {picks ? t.collections : t.skin}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
function TrustStrip() {
  const { t, settings } = useShop();
  const benefits = [
    { Icon: Truck, title: t.local, href: "/shipping" },
    { Icon: ShoppingBag, title: t.easy, href: "/collections" },
    ...(settings.phone
      ? [
          {
            Icon: MessageCircle,
            title: t.orders,
            href: "https://wa.me/" + settings.phone,
          },
          { Icon: Headphones, title: t.personal, href: "/#help" },
        ]
      : []),
  ];
  return (
    <div className="border-b bg-secondary">
      <div className="wrap grid grid-cols-2 gap-y-4 py-5 md:flex md:divide-x md:py-6">
        {benefits.map(({ Icon, title, href }) => (
          <Link
            key={title}
            className="flex flex-1 items-center justify-center gap-2 text-xs font-medium text-wine md:text-sm lg:gap-3"
            href={href}
          >
            <Icon
              strokeWidth={1.5}
              className="size-5 shrink-0 text-primary lg:size-6"
            />
            {title}
          </Link>
        ))}
      </div>
    </div>
  );
}
function ConcernGrid() {
  const { t, settings, merch } = useShop();
  const mapped = merch.active.length > 0;
  if (!mapped && !settings.phone) return null;
  const offsets = [
    "texture-one",
    "texture-two",
    "texture-three",
    "texture-four",
    "texture-five",
  ];
  return (
    <section className="wrap section-block" id="concerns">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2>{mapped ? t.concerns : t.guide}</h2>
        {!mapped && (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <MessageCircle className="size-4" />
            {t.guidance}
          </p>
        )}
      </div>
      <div className="flex snap-x gap-3 overflow-x-auto pb-2 md:grid md:grid-cols-5 lg:gap-5">
        {concerns.map((key, i) => {
          if (mapped && !merch.active.includes(key)) return null;
          const href = mapped
            ? "/collections?concern=" + key
            : "https://wa.me/" +
              settings.phone +
              "?text=" +
              encodeURIComponent(t.question + " " + t[key] + "?");
          return (
            <Link
              key={key}
              href={href}
              className="group w-36 shrink-0 snap-start md:w-auto"
            >
              <div className="relative aspect-5/4 overflow-hidden rounded-md bg-muted">
                <Image
                  width={2172}
                  height={724}
                  src="/textures.png"
                  sizes="(max-width:768px) 740px,100vw"
                  alt=""
                  className={"texture " + offsets[i]}
                />
              </div>
              <div className="mt-3 flex items-center justify-between gap-1 text-sm font-semibold group-hover:text-primary lg:text-base">
                {t[key]}
                <ArrowUpRight className="size-4 shrink-0 rtl:-scale-x-100" />
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
function Brands() {
  const { merch, items, t } = useShop();
  return merch.brands.length ? (
    <section className="wrap section-block" id="brands">
      <h2>{t.byBrand}</h2>
      <div
        className={
          merch.brands.length <= 2
            ? "grid grid-cols-2 gap-3"
            : "grid grid-cols-2 gap-3 lg:grid-cols-4"
        }
      >
        {merch.brands.map((brand) => {
          const p = items?.find((p) => p.brand === brand && p.images.length);
          return (
            <Link
              key={brand}
              href={"/collections/" + brandSlug(brand)}
              className="group flex min-h-24 items-center justify-center gap-2 bg-muted p-3 transition-colors hover:bg-secondary"
            >
              {p && (
                <span className="hidden w-20 shrink-0 sm:block">
                  <Photo p={p} />
                </span>
              )}
              <span
                dir="auto"
                className="wrap-anywhere text-center font-serif text-xl font-semibold lg:text-2xl"
              >
                {brand}
              </span>
              <ArrowUpRight className="size-4 shrink-0 rtl:-scale-x-100" />
            </Link>
          );
        })}
      </div>
    </section>
  ) : null;
}
function Assistance() {
  const { settings, t } = useShop();
  return (
    <section id="help" className="wrap py-section">
      <div className="grid overflow-hidden rounded-lg bg-secondary md:grid-cols-2">
        <div className="relative min-h-44">
          <Image
            fill
            src="/ritual.png"
            alt=""
            sizes="(max-width:768px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
        <div className="space-y-4 p-6 lg:p-12">
          <h2>{t.advice}</h2>
          <p className="max-w-md text-muted-foreground">{t.adviceText}</p>
          <Button className="cta" asChild>
            {settings.phone ? (
              <a href={"https://wa.me/" + settings.phone}>
                <MessageCircle />
                {t.ask}
              </a>
            ) : (
              <Link href="/contact">{t.contact}</Link>
            )}
          </Button>
        </div>
      </div>
    </section>
  );
}
export function Home() {
  const { t, merch, items } = useShop();
  const { picks, bundles, latest } = merch;
  return (
    <>
      <Hero />
      <TrustStrip />
      {!items && <Retry />}
      {picks.length > 0 && (
        <section id="picks" className="wrap section-block">
          <div className="flex items-center justify-between">
            <h2>{t.featured}</h2>
            <Link
              href="/collections"
              className="flex items-center gap-2 text-sm font-semibold text-primary"
            >
              {t.all}
              <ArrowRight className="size-4 rtl:rotate-180" />
            </Link>
          </div>
          <Grid products={picks} rail compact={picks.length === 2} />
        </section>
      )}
      <ConcernGrid />
      {!!bundles.length && (
        <section className="bg-secondary" id="bundles">
          <div className="wrap section-block">
            <div className="eyebrow">{t.offers}</div>
            <h2>{t.routine}</h2>
            <Grid products={bundles} rail />
          </div>
        </section>
      )}
      <Brands />
      {!!latest.length && (
        <section id="new" className="wrap section-block">
          <h2>{t.latest}</h2>
          <Grid products={latest} rail />
        </section>
      )}
      <Assistance />
    </>
  );
}
