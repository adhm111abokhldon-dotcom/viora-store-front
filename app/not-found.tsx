import Link from "next/link";
import { requestLanguage } from "@/lib/language";
import { copy } from "@/lib/copy";
import { Button } from "@/components/ui/button";
import type { Metadata } from "next";
export default async function Missing() {
  const t =
    copy[await requestLanguage()];
  return (
    <main className="space-y-6 py-32 text-center">
      <h1>{t.notFound}</h1>
      <Button asChild>
        <Link href="/">{t.back}</Link>
      </Button>
    </main>
  );
}

export async function metadata(): Promise<Metadata> {
  const t =
    copy[await requestLanguage()];
  return {
    title: t.notFound + " | Viora",
    description: t.notFound,
  };
}
