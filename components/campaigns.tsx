"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
} from "lucide-react";
import { useShop } from "./shop";
import { Button } from "./ui/button";

function imageSizes(src: string) {
  return src === "/ritual.png"
    ? "(min-width:768px) 55vw, 390px"
    : "(min-width:1660px) 55vw, (min-width:640px) 920px, 650px";
}
function imageClass(src: string) {
  return (
    "object-cover rtl:-scale-x-100 " +
    (src === "/beauty.png"
      ? "object-[78%_42%] sm:object-[84%_42%]"
      : "object-center")
  );
}
function campaigns({ t, merch }: ReturnType<typeof useShop>) {
  const slides = [
    {
      image: "/beauty.png",
      title: t.hero,
      accent: t.accent,
      label: t.shopNow,
      href: "/collections",
    },
  ];
  if (merch.latest.length)
    slides.push({
      image: "/ritual.png",
      title: t.latest,
      accent: t.newLine,
      label: t.discover,
      href: "/collections?sort=new",
    });
  if (merch.bundles.length)
    slides.push({
      image: "/textures.png",
      title: t.sets,
      accent: t.setLine,
      label: t.discover,
      href: "/collections?category=bundle",
    });
  else if (merch.active.length)
    slides.push({
      image: "/textures.png",
      title: t.skinLine,
      accent: t.skinAccent,
      label: t.discover,
      href: "#concerns",
    });
  if (slides.length === 1 && merch.brands.length)
    slides.push({
      image: "/ritual.png",
      title: t.byBrand,
      accent: "",
      label: t.discover,
      href: "#brands",
    });
  return slides;
}

export function Campaigns() {
  const shop = useShop(),
    { lang, t } = shop;
  const slides = campaigns(shop),
    count = slides.length;
  const [index, setIndex] = useState(0),
    [paused, setPaused] = useState(false);
  const root = useRef<HTMLElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const current = index % count,
    slide = slides[current];
  const [visibleImage, setVisibleImage] = useState(slide.image);
  const [loaded, setLoaded] = useState(slide.image);
  const direction = lang === "ar" ? -1 : 1;
  function move(step: number) {
    setIndex((current + step + count) % count);
  }
  useEffect(() => {
    const node = root.current;
    if (!node || paused || count < 2) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number | undefined;
    let visible = false;
    const schedule = () => {
      window.clearInterval(timer);
      if (!visible || reduced.matches || document.hidden) return;
      timer = window.setInterval(() => {
        if (
          node.matches(":focus-within") ||
          (window.matchMedia("(hover:hover)").matches &&
            node.matches(":hover")) ||
          document.querySelector('[role="dialog"]')
        )
          return;
        setIndex((i) => (i + 1) % count);
      }, 6500);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    observer.observe(node);
    reduced.addEventListener("change", schedule);
    document.addEventListener("visibilitychange", schedule);
    return () => {
      observer.disconnect();
      window.clearInterval(timer);
      reduced.removeEventListener("change", schedule);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [paused, count, current]);
  return (
    <section
      id="campaigns"
      ref={root}
      aria-label={t.campaigns}
      className="relative isolate touch-pan-y touch-pinch-zoom overflow-hidden bg-rosewash"
      onKeyDown={(e) => {
        if (
          e.altKey ||
          e.ctrlKey ||
          e.metaKey ||
          !["ArrowLeft", "ArrowRight"].includes(e.key)
        )
          return;
        e.preventDefault();
        move((e.key === "ArrowRight" ? 1 : -1) * direction);
      }}
      onTouchStart={(e) => {
        const point = e.touches[0];
        start.current =
          e.touches.length === 1
            ? { x: point.clientX, y: point.clientY }
            : null;
      }}
      onTouchEnd={(e) => {
        if (!start.current) return;
        const { clientX, clientY } = e.changedTouches[0],
          dx = clientX - start.current.x,
          dy = clientY - start.current.y;
        start.current = null;
        if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.5)
          move((dx < 0 ? 1 : -1) * direction);
      }}
    >
      <div className="absolute inset-y-0 end-0 -z-10 w-[46%] sm:w-1/2 lg:w-[55%]">
        {visibleImage !== slide.image && (
          <Image
            key={visibleImage}
            src={visibleImage}
            alt=""
            fill
            sizes={imageSizes(visibleImage)}
            className={imageClass(visibleImage)}
          />
        )}
        <Image
          key={slide.image}
          src={slide.image}
          alt=""
          fill
          preload={current === 0}
          sizes={imageSizes(slide.image)}
          className={
            imageClass(slide.image) +
            " transition-opacity duration-300 " +
            (slide.image === visibleImage || slide.image === loaded
              ? "opacity-100"
              : "opacity-0")
          }
          onLoad={(e) => {
            if (!e.currentTarget.isConnected) return;
            setLoaded(slide.image);
            if (matchMedia("(prefers-reduced-motion: reduce)").matches)
              setVisibleImage(slide.image);
          }}
          onTransitionEnd={() => setVisibleImage(slide.image)}
          onError={(e) => {
            e.currentTarget.hidden = true;
          }}
        />
      </div>
      <div className="wrap">
        <div className="flex min-h-54 w-[53%] flex-col items-start justify-center pt-4 pb-1 sm:min-h-64 sm:w-1/2 lg:min-h-76 lg:w-[44%]">
          <p className="eyebrow mb-3 hidden sm:block">{t.intro}</p>
          <h1 className="campaign text-[clamp(1.42rem,5.75vw,3.4rem)]! leading-[1.08] rtl:leading-snug">
            {slide.title}
            {slide.accent && (
              <>
                <br />
                <em className="font-serif text-accent">{slide.accent}</em>
              </>
            )}
          </h1>
          <Button asChild className="mt-4 px-4! sm:px-6!">
            <Link href={slide.href}>
              {slide.label}
              <ArrowRight className="rtl:rotate-180" />
            </Link>
          </Button>
          {count > 1 && (
            <div className="mt-2 -ms-2 flex items-center text-wine sm:mt-4 [&_button]:transition-colors [&_button]:grid [&_button]:h-11 [&_button]:place-items-center [&_button]:rounded-full [&_button]:hover:bg-background/60 [&_svg]:size-4">
              <button
                className="w-11"
                aria-label={t.previous}
                onClick={() => move(-1)}
              >
                <ChevronLeft className="rtl:rotate-180" />
              </button>
              {slides.map((s, i) => (
                <button
                  key={s.href}
                  className="w-6 sm:w-8"
                  aria-label={s.title + " " + s.accent}
                  aria-current={i === current ? "true" : undefined}
                  onClick={() => setIndex(i)}
                >
                  <span
                    className={
                      "rounded-full h-1.5 w-5 transition-[scale,opacity,background-color] " +
                      (current === i ? "scale-x-100 bg-accent" : "scale-x-30 bg-primary opacity-45")
                    }
                  />
                </button>
              ))}
              <button
                className="w-11"
                aria-label={t.next}
                onClick={() => move(1)}
              >
                <ChevronRight className="rtl:rotate-180" />
              </button>
              <button
                className="absolute end-3 bottom-3 w-11 bg-background/90 shadow-sm motion-reduce:hidden!"
                aria-label={paused ? t.play : t.pause}
                onClick={() => setPaused(!paused)}
              >
                {paused ? <Play /> : <Pause />}
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
