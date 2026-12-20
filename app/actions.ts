"use server";
import { requestLanguage } from "@/lib/language";
import { list } from "@/lib/api";
export async function refreshCatalog() {
  try {
    return await list(await requestLanguage());
  } catch {
    return null;
  }
}
