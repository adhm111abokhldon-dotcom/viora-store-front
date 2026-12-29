import { catalog, CatalogError } from "@/lib/api";
import type { NextRequest } from "next/server";

export const maxDuration = 150;

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const lang = params.get("lang");
  const slug = params.get("slug");
  const headers = { "Cache-Control": "private, no-store" };
  if ((lang !== "en" && lang !== "ar") || slug === "")
    return new Response(null, { status: 400, headers });
  try {
    return Response.json(await catalog(lang, slug ?? undefined), { headers });
  } catch (error) {
    return new Response(null, {
      status: error instanceof CatalogError ? error.status : 502,
      headers,
    });
  }
}
