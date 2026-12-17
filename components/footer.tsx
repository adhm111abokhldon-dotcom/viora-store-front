"use client";
import Link from "next/link";
import { MessageCircle, ArrowUpRight } from "lucide-react";
import { useShop } from "./shop";
import { Logo, ShopLinks } from "./header";
export function Footer() {
  const { t, settings } = useShop();
  return (
    <footer className="mt-auto bg-wine text-on-wine">
      <div className="wrap grid grid-cols-2 gap-8 py-10 text-sm md:grid-cols-4 md:py-14">
        <div className="col-span-2 md:col-span-1 [&_a]:text-on-wine">
          <Logo />
          <p className="mt-2">{t.label}</p>
        </div>
        <nav className="grid content-start gap-3 hover:[&_a]:text-on-wine [&_a:hover]:underline">
          <strong>{t.shopGroup}</strong>
          <ShopLinks />
          <Link href="/search">{t.search}</Link>
        </nav>
        <nav className="grid content-start gap-3 hover:[&_a]:text-on-wine [&_a:hover]:underline">
          <strong>{t.help}</strong>
          <Link href="/contact">{t.contact}</Link>
          <Link href="/shipping">{t.shipping}</Link>
          {settings.phone && (
            <a
              className="flex items-center gap-2"
              href={"https://wa.me/" + settings.phone}
            >
              <MessageCircle className="size-4" />
              {t.wa}
            </a>
          )}
        </nav>
        <nav className="grid content-start gap-3 hover:[&_a]:text-on-wine [&_a:hover]:underline">
          <strong>Viora</strong>
          <Link href="/about">{t.about}</Link>
          {[
            [settings.instagram, t.ig],
            [settings.facebook, t.fb],
          ].map(
            ([url, name]) =>
              url && (
                <a className="flex items-center gap-2" key={url} href={url}>
                  {name}
                  <ArrowUpRight className="size-4 rtl:-scale-x-100" />
                </a>
              ),
          )}
        </nav>
      </div>
    </footer>
  );
}
