import { Suspense } from "react";
import Loading from "@/components/loading";
import { requestLanguage } from "@/lib/language";
import { notFound } from "next/navigation";
import CatalogRetry from "@/components/catalog-retry";
import { list, detail } from "@/lib/api";
import { brandSlug } from "@/lib/catalog";
import { copy, routes, Route } from "@/lib/copy";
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
  const { product, retryable } =
    route === "products"
      ? await detail(lang, slug)
      : { product: undefined, retryable: false };
  if (product === null) notFound();
  return { lang, route, slug, product, retryable };
}
export async function generateMetadata(props: Props) {
  const { lang, product, route, slug } = await info(props);
  const t = copy[lang];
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
  const data = await info(props);
  if (data.slug && data.route === "collections") return renderStore(data);
  return (
    <Suspense fallback={<Loading route={data.route} />}>
      <Content data={data} />
    </Suspense>
  );
}
async function Content({ data }: { data: Awaited<ReturnType<typeof info>> }) {
  return renderStore(data);
}
async function renderStore(data: Awaited<ReturnType<typeof info>>) {
  const { lang, route, slug, product } = data;
  const { items, retryable } =
    route === "products" && !product
      ? { items: null, retryable: data.retryable }
      : await list(lang);
  if (
    items &&
    route === "collections" &&
    slug &&
    !items.some(
      (p) => p.brand && brandSlug(p.brand) === encodeURIComponent(slug),
    )
  )
    notFound();
  const number = process.env.VIORA_WHATSAPP?.replace(/[+\s-]/g, "") ?? "";
  const settings = {
    phone: /^[1-9]\d{7,14}$/.test(number) ? number : "",
    instagram: process.env.VIORA_INSTAGRAM ?? "",
    facebook: process.env.VIORA_FACEBOOK ?? "",
  };
  const store = (
    <Store
      key={route + slug}
      lang={lang}
      route={route}
      slug={slug}
      product={product}
      initial={items}
      settings={settings}
    />
  );
  // Informational pages remain readable even when the catalog is down.
  if (route === "about" || route === "contact" || route === "shipping")
    return store;
  return retryable ? (
    <CatalogRetry key={route + slug} route={route}>
      {store}
    </CatalogRetry>
  ) : (
    store
  );
}
