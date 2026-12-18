"use client";
import Link from "next/link";
import { useRef, useEffect, useState, useId, type ReactNode } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useShop } from "./shop";
import { Button } from "./ui/button";

export function BrowseRow({
  title,
  href,
  id,
  children,
  compact = false,
}: {
  title: string;
  href?: string;
  id?: string;
  children: ReactNode;
  compact?: boolean;
}) {
  const { t, lang } = useShop();
  const rail = useRef<HTMLDivElement>(null);
  const label = useId();
  const [edges, setEdges] = useState({ start: true, end: true });
  const direction = lang === "ar" ? -1 : 1;
  useEffect(() => {
    const row = rail.current!;
    function sync() {
      const offset = Math.abs(row.scrollLeft);
      const start = offset <= 1,
        end = row.scrollWidth - row.clientWidth - offset <= 1;
      setEdges((old) =>
        old.start === start && old.end === end ? old : { start, end },
      );
    }
    const resize = new ResizeObserver(sync);
    resize.observe(row);
    row.addEventListener("scroll", sync, { passive: true });
    sync();
    return () => {
      resize.disconnect();
      row.removeEventListener("scroll", sync);
    };
  }, [children, lang]);
  function move(step: number) {
    const row = rail.current!;
    const item = row.firstElementChild;
    if (!item) return;
    const stride =
      item.getBoundingClientRect().width +
      parseFloat(getComputedStyle(row).columnGap);
    row.scrollBy({
      left:
        direction *
        step *
        stride *
        Math.max(1, Math.floor((row.clientWidth + 1) / stride)),
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  return (
    <section
      id={id}
      aria-labelledby={label}
      className={"wrap space-y-3 " + (compact ? "pt-3 pb-1" : "py-4 lg:py-5")}
    >
      <div className="flex min-h-11 items-center justify-between gap-2">
        <h2
          id={label}
          className={
            compact
              ? "text-lg sm:text-xl"
              : "min-w-0 text-xl wrap-anywhere sm:text-2xl lg:text-3xl"
          }
        >
          <bdi>{title}</bdi>
        </h2>
        <div className="flex shrink-0 items-center gap-2 sm:gap-4">
          {href && (
            <Link
              href={href}
              className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary hover:underline"
            >
              {t.all}
              <ArrowRight className="hidden size-4 rtl:rotate-180 sm:block" />
            </Link>
          )}
          {!(edges.start && edges.end) && (
            <div className="flex gap-1">
              <Button
                variant="outline"
                size="icon"
                className="size-11 rounded-full disabled:opacity-35"
                aria-label={t.previous}
                disabled={edges.start}
                onClick={() => move(-1)}
              >
                <ChevronLeft className="rtl:rotate-180" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="size-11 rounded-full disabled:opacity-35"
                aria-label={t.next}
                disabled={edges.end}
                onClick={() => move(1)}
              >
                <ChevronRight className="rtl:rotate-180" />
              </Button>
            </div>
          )}
        </div>
      </div>
      <div
        ref={rail}
        role="group"
        aria-labelledby={label}
        tabIndex={edges.start && edges.end ? -1 : 0}
        onKeyDown={(e) => {
          if (
            e.currentTarget !== e.target ||
            e.altKey ||
            e.ctrlKey ||
            e.metaKey ||
            !["ArrowLeft", "ArrowRight"].includes(e.key)
          )
            return;
          e.preventDefault();
          move((e.key === "ArrowRight" ? 1 : -1) * direction);
        }}
        className="flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain py-1 [scrollbar-width:none] lg:gap-5 [&>*]:shrink-0 [&>*]:snap-start [&_:focus-visible]:outline-offset-[-2px]"
      >
        {children}
      </div>
    </section>
  );
}
