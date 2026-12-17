"use client";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { useState, FormEvent } from "react";
import { productUrl, cents, usd } from "@/lib/catalog";
import { useShop } from "./shop";
import { Photo, Quantity } from "./product";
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
  const [invalid, setInvalid] = useState(false);
  if (!ready) return <Skeleton className="h-52" />;
  if (!items) return <p>{t.error}</p>;
  if (!rows.length)
    return (
      <div className="space-y-6 py-12 text-center">
        <p>{t.empty}</p>
        <Button asChild onClick={() => open(false)}>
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
      fields.some((k) => k !== "notes" && !get(k)) ||
      !/^\+?[\d٠-٩۰-۹]{7,15}$/.test(get("phone").replace(/[\s()-]/g, ""));
    setInvalid(bad);
    if (bad || !(await verify())) return;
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
      {changed && !warning && <p role="alert">{t.change}</p>}
      {rows.map(({ id, p, qty, price, slug }) => (
        <div key={id} className="flex gap-3 border-b pb-5">
          {p && (
            <Link
              href={productUrl(p)}
              className="w-16 shrink-0 sm:w-20"
              onClick={() => open(false)}
            >
              <Photo p={p} />
            </Link>
          )}
          <div className="min-w-0 grow space-y-2">
            <div className="flex justify-between gap-2">
              <span className="wrap-anywhere">{p?.name ?? slug}</span>
              {p && <bdi>{usd(cents(p) * qty)}</bdi>}
            </div>
            {p && (
              <p className="text-sm">
                {qty} × {price !== cents(p) && <del>{usd(price)}</del>}{" "}
                <bdi>{usd(cents(p))}</bdi>
              </p>
            )}
            {!p?.isAvailable && (
              <p className="text-destructive">{p ? t.sold : t.missing}</p>
            )}
            <div className="flex flex-wrap items-center justify-between">
              {p?.isAvailable && !checkout && (
                <Quantity value={qty} change={(n) => update(id, n)} />
              )}
              {(!checkout || !p?.isAvailable) && (
                <Button
                  variant="link"
                  className="px-0"
                  onClick={() => update(id, 0)}
                >
                  {t.remove}
                </Button>
              )}
            </div>
          </div>
        </div>
      ))}
      <div className="flex justify-between font-semibold">
        <span>{t.subtotal}</span>
        <bdi>USD {usd(total)}</bdi>
      </div>
      <p className="text-sm">{t.fee}</p>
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
    <div className="grid items-start gap-10 md:grid-cols-2">
      <Card className="gap-5 p-6 shadow-none md:col-start-2 md:row-start-1">
        <h2>{t.summary}</h2>
        <Separator />
        {summary}
      </Card>
      <form className="space-y-5" onSubmit={submit}>
        {fields.map((k) => (
          <Field key={k}>
            <FieldLabel htmlFor={k}>{t[k]}</FieldLabel>
            {k === "notes" ? (
              <Textarea id={k} name={k} maxLength={400} />
            ) : (
              <Input
                id={k}
                name={k}
                className="h-12"
                type={k === "phone" ? "tel" : "text"}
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
          </Field>
        ))}
        <p className="text-sm text-muted-foreground">{t.notice}</p>
        {(invalid || warning || !settings.phone) && (
          <p role="alert" className="text-destructive">
            {invalid ? t.invalid : warning || t.offline}
          </p>
        )}
        <Button
          type="submit"
          disabled={!settings.phone || blocked || busy}
          className="cta w-full"
        >
          <MessageCircle />
          {busy ? t.checking : t.send}
        </Button>
      </form>
    </div>
  );
}
