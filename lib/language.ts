import { cookies, headers } from "next/headers";
import type { Lang } from "./copy";

export async function requestLanguage(): Promise<Lang> {
  const saved = (await cookies()).get("language")?.value;
  if (saved === "ar" || saved === "en") return saved;

  const preferences = (await headers()).get("accept-language") ?? "";
  let language: Lang = "en";
  let priority = 0;
  for (const entry of preferences.split(",")) {
    const [locale, weight = "1"] = entry.trim().toLowerCase().split(/\s*;\s*q=/);
    const code = locale.split("-")[0];
    const quality = Number(weight);
    if ((code === "ar" || code === "en") && quality > priority && quality <= 1) {
      language = code;
      priority = quality;
    }
  }
  return language;
}
