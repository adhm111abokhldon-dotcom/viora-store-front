"use server";
import { cookies } from "next/headers";
import { list } from "@/lib/api";
export async function refreshCatalog() {
  try {
    return await list(
      (await cookies()).get("language")?.value === "ar" ? "ar" : "en",
    );
  } catch {
    return null;
  }
}
