"use client";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useShop } from "./shop";
import { Button } from "./ui/button";

export function Campaigns() {
  const { t } = useShop();
  return (
    <section id="campaigns" className="relative overflow-clip bg-[#f6dfdc]">
      <div className="absolute inset-y-0 right-0 w-full max-w-store md:ltr:mask-l-from-85% md:rtl:right-[38%] md:rtl:mask-r-from-85%">
        <Image
          src="/hero-img.jpeg"
          alt=""
          fill
          preload
          sizes="(min-width:1504px) 1504px, (min-width:768px) 100vw, 800px"
          className="object-cover object-[62%_36%] max-md:rtl:object-right md:object-[50%_36%]"
        />
      </div>
      <div className="relative">
        <div className="wrap max-md:rtl:bg-[radial-gradient(ellipse_55%_32%_at_85%_60%,#fff8f6b3,transparent)]">
          <div className="me-auto flex min-h-[clamp(25rem,108vw,28rem)] w-fit flex-col items-start justify-end py-5 md:min-h-[clamp(23.75rem,31vw,31rem)] md:w-[43%] md:justify-center">
            <p className="eyebrow mb-2 md:mb-3">{t.intro}</p>
            <h1 className="campaign">
              {t.hero}
              <br />
              <em className="font-serif text-accent">{t.accent}</em>
            </h1>
            <p className="mt-4 hidden max-w-xs text-balance text-base leading-relaxed md:block">
              {t.heroDescription}
            </p>
            <Button asChild className="mt-4 px-6! md:mt-5">
              <Link href="/collections">
                {t.heroCta}
                <ArrowRight className="rtl:rotate-180" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
