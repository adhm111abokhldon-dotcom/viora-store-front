"use client";
import Link from "next/link";
import { Check } from "lucide-react";
import { categoryLabel, type Product } from "@/lib/catalog";
import { useShop } from "./shop";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "./ui/accordion";

function splitContentLines(text: string | null) {
  return (
    text
      ?.split(/\r\n?|\n/)
      .map((line) => line.trim())
      .filter(Boolean) ?? []
  );
}
function Highlights({
  text,
  steps = false,
}: {
  text: string | null;
  steps?: boolean;
}) {
  const { t } = useShop();
  const lines = splitContentLines(text);
  if (!lines.length) return null;
  const List = steps ? "ol" : "ul";
  return (
    <section
      className={
        steps
          ? "space-y-4 py-5"
          : "space-y-4 rounded-lg bg-secondary p-5 md:p-7"
      }
    >
      <h2 className="text-xl md:text-2xl">{steps ? t.howToUse : t.love}</h2>
      {lines.length === 1 ? (
        <p className="max-w-prose leading-7">
          <bdi>{lines[0]}</bdi>
        </p>
      ) : (
        <List
          className={
            steps ? "grid gap-3" : "grid gap-x-8 gap-y-3 lg:grid-cols-2"
          }
        >
          {lines.map((line, index) => (
            <li key={index} className="flex items-start gap-3 leading-7">
              {steps ? (
                <span
                  aria-hidden="true"
                  className="shrink-0 font-semibold whitespace-nowrap text-primary tabular-nums"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
              ) : (
                <Check
                  aria-hidden="true"
                  className="mt-1 size-5 shrink-0 text-primary"
                />
              )}
              <span className="min-w-0 max-w-prose">
                <bdi>{steps ? line : line.replace(/^[*•]\s+/, "")}</bdi>
              </span>
            </li>
          ))}
        </List>
      )}
    </section>
  );
}
export function ProductContent({ p }: { p: Product }) {
  const { t } = useShop();
  const details = (["description", "ingredients"] as const).filter(
    (k) =>
      p[k]?.trim() &&
      (k !== "description" || p[k]?.trim() !== p.shortDescription?.trim()),
  );
  const links = [
    ...(p.category
      ? [
          {
            label: categoryLabel(t, p.category),
            href: "/collections?category=" + p.category,
          },
        ]
      : []),
    ...p.skinConcerns.map((c) => ({
      label: t[c],
      href: "/collections?concern=" + c,
    })),
  ];
  if (
    !p.benefits?.trim() &&
    !p.howToUse?.trim() &&
    !details.length &&
    !links.length
  )
    return null;
  return (
    <div className="mx-auto max-w-5xl wrap-anywhere">
      <Highlights text={p.benefits} />
      <Highlights text={p.howToUse} steps />
      {!!details.length && (
        <Accordion type="multiple" className="border-y">
          {details.map((k) => (
            <AccordionItem key={k} value={k}>
              <AccordionTrigger className="py-4 text-base font-semibold">
                {t[k]}
              </AccordionTrigger>
              <AccordionContent className="max-w-prose text-base leading-7 whitespace-pre-line">
                <bdi>{p[k]?.trim()}</bdi>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      )}
      {!!links.length && (
        <nav
          aria-label={t.exploreProduct}
          className="flex flex-wrap items-center gap-2 pt-5"
        >
          <span className="me-2 text-sm font-semibold">{t.exploreProduct}</span>
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium text-primary hover:bg-secondary"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
