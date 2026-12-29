import { headers } from "next/headers";
import { userAgent } from "next/server";
import { catalog, CatalogError } from "@/lib/api";
import { cache } from "react";
import { requestLanguage } from "@/lib/language";
import { notFound } from "next/navigation";
import { copy, routes, Route, Lang } from "@/lib/copy";
import Store from "@/components/store";
type Props = { params: Promise<{ path?: string[] }> };
async function info({ params }: Props) {
  const [key = "home", slug, extra] = (await params).path ?? [];
  const route = key as Route;
  if (
    !routes.includes(route) ||
    extra ||
    (slug && !["products", "collections"].includes(key)) ||
    (key === "products" && !slug) ||
    (key === "home" && (await params).path)
  )
    notFound();
  const lang = await requestLanguage();

  return { lang, route, slug };
}

// Link previews and crawlers need the product in the initial HTML.
// Browser navigation never waits for Render.
const preview = cache(async (lang: Lang, slug: string) => {
  if (!userAgent({ headers: new Headers(await headers()) }).isBot) return;
  try {
    return await catalog(
      lang,
      slug,
      undefined,
      process.env.VIORA_API_URL?.replace(/\/+$/, ""),
    );
  } catch (error) {
    if (error instanceof CatalogError && error.status === 404) notFound();
  }
});
export async function generateMetadata(props: Props) {
  const { lang, route, slug } = await info(props);
  const t = copy[lang];
  const product = route === "products" ? await preview(lang, slug) : undefined;
  if (route === "products" && !product)
    return { title: null, description: null };
  if (product) {
    const title = product.seoTitle || product.name;
    const description =
      product.seoDescription ||
      product.shortDescription?.trim() ||
      product.description?.trim() ||
      null;
    return {
      title,
      description,
      openGraph: { title, description, images: product.images.slice(0, 1) },
    };
  }
  const title =
    (route === "home" ? t.label : (slug?.replaceAll("-", " ") ?? t[route])) +
    " | Viora";
  return {
    title,
    description: t.aboutText,
    openGraph: { title, images: [] },
  };
}
export default async function Page(props: Props) {
  const { lang, route, slug } = await info(props);
  const product = route === "products" ? await preview(lang, slug) : undefined;
  const number = process.env.VIORA_WHATSAPP?.replace(/[+\s-]/g, "") ?? "";
  const settings = {
    phone: /^[1-9]\d{7,14}$/.test(number) ? number : "",
    instagram: process.env.VIORA_INSTAGRAM ?? "",
    facebook: process.env.VIORA_FACEBOOK ?? "",
  };
  return (
    <Store
      key={route + slug}
      lang={lang}
      route={route}
      slug={slug}
      product={product}
      settings={settings}
    />
  );
}
