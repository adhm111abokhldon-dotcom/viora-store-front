"use server";
import { requestLanguage } from "@/lib/language";
import { list } from "@/lib/api";
export async function refreshCatalog() {
  return list(await requestLanguage());
}
