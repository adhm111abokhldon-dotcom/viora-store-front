"use server";
import { list } from "@/lib/api";
export async function refreshCatalog() {
  try {
    return await list();
  } catch {
    return null;
  }
}
