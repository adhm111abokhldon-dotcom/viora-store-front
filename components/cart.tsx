"use client";
import Link from "next/link";
import {
  MessageCircle,
  ShoppingBag,
  Truck,
  Trash2,
  MapPin,
  LoaderCircle,
} from "lucide-react";
import { useState, useEffect, useRef, FormEvent } from "react";
import { productUrl, cents, discount, usd } from "@/lib/catalog";
import { cn } from "@/lib/utils";
import { useShop } from "./shop";
import { Photo, Quantity, Price } from "./product";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Field, FieldLabel } from "./ui/field";
import { Separator } from "./ui/separator";
import { Skeleton } from "./ui/skeleton";
import { Card } from "./ui/card";
const fields = ["name", "phone", "city", "address", "notes"] as const;
export function Cart({
  checkout = false,
  sheet = false,
}: {
  checkout?: boolean;
  sheet?: boolean;
}) {
  const {
    rows,
    t,
    ready,
    settings,
    blocked,
    changed,
    warning,
    total,
    busy,
    verify,
    update,
    open,
    items,
  } = useShop();
  const [invalid, setInvalid] = useState<string>();
  const alert = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (checkout && warning) {
      alert.current?.focus({ preventScroll: true });
      alert.current?.scrollIntoView({ block: "center" });
    }
  }, [checkout, warning]);
  if (!ready) return <Skeleton className="h-52" />;
  if (!items)
    return (
      <>
        <p role="alert" className="text-destructive">
          {t.error}
        </p>
        <Button onClick={() => location.reload()}>{t.retry}</Button>
      </>
    );
  if (!rows.length)
    return (
      <div className="space-y-6 py-12 text-center">
        <ShoppingBag
          className="mx-auto size-12 text-primary"
          strokeWidth={1.25}
        />
        <h2>{t.empty}</h2>
        <p className="text-sm text-muted-foreground">{t.cartHint}</p>
        <Button className="cta" asChild onClick={() => open(false)}>
          <Link href="/collections">{t.shop}</Link>
        </Button>
      </div>
    );
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy || blocked || !settings.phone) return;
    const data = new FormData(e.currentTarget);
    const get = (key: string) => String(data.get(key) ?? "").trim();
    const bad =
      fields.find((k) => k !== "notes" && !get(k)) ||
      (!/^\+?[\d٠-٩۰-۹]{7,15}$/.test(get("phone").replace(/[\s()-]/g, ""))
        ? "phone"
        : undefined);
    setInvalid(bad);
    if (bad) {
      document.getElementById(bad)?.focus();
      return;
    }
    if (!(await verify())) return;
    const lines = rows.map(
      ({ p, qty }) =>
        [p!.brand, p!.name, p!.size ? p!.size + " " + (p!.sizeUnit || "") : ""]
          .filter(Boolean)
          .join(" ") +
        " — " +
        qty +
        " × " +
        usd(cents(p!)) +
        " = " +
        usd(qty * cents(p!)),
    );
    const msg = [
      t.order,
      "",
      ...lines,
      "",
      t.subtotal + " USD " + usd(total),
      t.fee,
      "",
      ...fields.filter(get).map((k) => t[k] + ": " + get(k)),
    ].join("\n");
    window.location.assign(
      "https://wa.me/" + settings.phone + "?text=" + encodeURIComponent(msg),
    );
  }
  const summary = (
    <div className="space-y-5">
      {changed && !warning && (
        <p
          role="alert"
          className="rounded-md bg-neutral-hover p-3 text-sm font-semibold"
        >
          {t.change}
        </p>
      )}
      {rows.map(({ id, p, qty, price, slug }) => (
        <div key={id} className="flex gap-3 border-b pb-5">
          {p && (
            <Link
              href={productUrl(p)}
              className="w-20 shrink-0 self-start rounded-md bg-muted sm:w-24"
              onClick={() => open(false)}
            >
              <Photo p={p} thumbnail />
            </Link>
          )}
          <div className="min-w-0 grow space-y-2">
            <div className="flex justify-between gap-2">
              <div className="min-w-0 wrap-anywhere font-medium">
                {p?.brand && <div className="eyebrow mb-1">{p.brand}</div>}
                {p ? (
                  <Link
                    className="underline-offset-4 hover:underline"
                    href={productUrl(p)}
                    onClick={() => open(false)}
                  >
                    <bdi>{p.name}</bdi>
                  </Link>
                ) : (
                  slug
                )}
              </div>
              {p && (
                <bdi
                  dir="ltr"
                  className={cn(
                    "shrink-0 font-semibold tabular-nums",
                    discount(p.discountPercentage) ? "text-sale" : "text-wine",
                  )}
                >
                  {usd(cents(p) * qty)}
                </bdi>
              )}
            </div>
            {p && (
              <p
                dir="ltr"
                className="text-sm text-muted-foreground [html[dir=rtl]_&]:text-right"
              >
                {qty} × {price !== cents(p) && <del>{usd(price)}</del>}{" "}
                <Price p={p} />
              </p>
            )}
            {!p?.isAvailable && (
              <p className={p ? "text-muted-foreground" : "text-destructive"}>
                {p ? t.sold : t.missing}
              </p>
            )}
            <div className="flex flex-wrap items-center justify-between gap-1">
              {p?.isAvailable && !checkout && (
                <Quantity value={qty} change={(n) => update(id, n)} />
              )}
              {(!checkout || !p?.isAvailable) && (
                <Button
                  variant="link"
                  aria-description={p?.name || slug}
                  className="px-1! text-muted-foreground hover:text-foreground"
                  onClick={() => update(id, 0)}
                >
                  <Trash2 />
                  {t.remove}
                </Button>
              )}
            </div>
          </div>
        </div>
      ))}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="flex flex-wrap justify-between gap-2 text-xl font-bold tabular-nums"
      >
        <span>{t.subtotal}</span>
        <bdi>USD {usd(total)}</bdi>
      </div>
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <Truck className="size-4 shrink-0" />
        {t.fee}
      </p>
      {blocked && (
        <p role="alert" className="text-destructive">
          {t.blocked}
        </p>
      )}
      {!checkout && !blocked && (
        <Button asChild className="cta w-full" onClick={() => open(false)}>
          <Link href="/checkout">{t.checkout}</Link>
        </Button>
      )}
      {(sheet || checkout) && (
        <Button
          variant="outline"
          asChild
          className="w-full"
          onClick={() => open(false)}
        >
          <Link href="/cart">{t.view}</Link>
        </Button>
      )}
    </div>
  );
  if (!checkout) return summary;
  return (
    <div className="grid items-start gap-8 md:grid-cols-2 lg:gap-16">
      <Card className="min-w-0 gap-5 rounded-md border-0 bg-secondary p-4 shadow-none lg:p-7 md:col-start-2 md:row-start-1">
        <h2 className="text-xl">{t.summary}</h2>
        <Separator />
        {summary}
      </Card>
      <form
        noValidate
        aria-busy={busy}
        className="min-w-0 space-y-5"
        onSubmit={submit}
      >
        <h2 className="flex items-center gap-2 text-xl">
          <MapPin className="size-5" />
          {t.details}
        </h2>
        {fields.map((k) => (
          <Field key={k}>
            <FieldLabel htmlFor={k}>
              {t[k]}
              {k !== "notes" && <span aria-hidden="true"> *</span>}
            </FieldLabel>
            {k === "notes" ? (
              <Textarea disabled={busy} id={k} name={k} maxLength={400} />
            ) : (
              <Input
                id={k}
                name={k}
                className="h-12"
                placeholder={k === "address" ? t.addressHint : undefined}
                type={k === "phone" ? "tel" : "text"}
                inputMode={k === "phone" ? "tel" : "text"}
                dir={k === "phone" ? "ltr" : undefined}
                aria-invalid={invalid === k}
                aria-describedby={invalid === k ? "field-error" : undefined}
                onChange={() => {
                  if (invalid === k) setInvalid(undefined);
                }}
                disabled={busy}
                autoComplete={
                  {
                    name: "name",
                    phone: "tel",
                    city: "address-level2",
                    address: "street-address",
                  }[k]
                }
                maxLength={200}
                required
              />
            )}
            {invalid === k && (
              <p
                id="field-error"
                role="alert"
                className="text-sm text-destructive"
              >
                {k === "phone" ? t.phoneError : t.required}
              </p>
            )}
          </Field>
        ))}
        <p className="rounded-md bg-muted p-4 text-sm leading-relaxed text-muted-foreground">
          {t.timing} {t.notice}
        </p>
        {(warning || !settings.phone) && (
          <p
            ref={alert}
            tabIndex={-1}
            role="alert"
            className="rounded-md border border-current p-4 font-medium text-destructive"
          >
            {warning || t.offline}
          </p>
        )}
        <Button
          type="submit"
          aria-busy={busy}
          disabled={!settings.phone || blocked || busy}
          className="cta w-full"
        >
          {busy ? (
            <LoaderCircle className="motion-safe:animate-spin" />
          ) : (
            <MessageCircle />
          )}
          {busy ? t.checking : t.send}
        </Button>
      </form>
    </div>
  );
}
