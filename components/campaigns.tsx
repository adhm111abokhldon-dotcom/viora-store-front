"use client";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useShop } from "./shop";
import { Button } from "./ui/button";

export function Campaigns() {
  const { t } = useShop();
  return (
    <section id="campaigns" className="relative bg-[#fff8f6]">
      <div className="relative h-[clamp(19rem,86vw,22rem)] md:absolute md:inset-0 md:h-auto">
        <Image
          src="/hero-img.jpeg"
          alt=""
          fill
          preload
          sizes="(min-width:768px) 100vw, max(100vw, 626px)"
          className="object-cover object-[94%_36%] md:object-[50%_35%]"
        />
      </div>
      <div className="relative md:bg-linear-to-r md:from-white/40 md:to-transparent md:to-50%">
        <div className="wrap">
          <div className="mr-auto flex flex-col items-start justify-center py-6 md:min-h-[clamp(26rem,44vw,38rem)] md:w-[43%]">
            <p className="eyebrow mb-4 hidden md:block">{t.intro}</p>
            <h1 className="campaign">
              {t.hero}
              <br />
              <em className="font-serif text-accent">{t.accent}</em>
            </h1>
            <p className="mt-3 max-w-xs text-balance text-sm leading-relaxed md:mt-5 md:text-base">
              {t.heroDescription}
            </p>
            <Button asChild className="mt-5 px-6! md:mt-6">
              <Link href="/collections">
                {t.shop}
                <ArrowRight className="rtl:rotate-180" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
