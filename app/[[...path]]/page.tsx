import { Suspense } from "react";
import Loading from "@/components/loading";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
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
  const lang = (await cookies()).get("language")?.value === "ar" ? "ar" : "en";
  const product =
    route === "products"
      ? await detail(lang, slug).catch(() => undefined)
      : undefined;
  if (product === null) notFound();
  return { lang, route, slug, product } as const;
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
    <Suspense
      fallback={
        <Loading detail={!!data.product} home={data.route === "home"} />
      }
    >
      <Content data={data} />
    </Suspense>
  );
}
async function Content({ data }: { data: Awaited<ReturnType<typeof info>> }) {
  return renderStore(data);
}
async function renderStore(data: Awaited<ReturnType<typeof info>>) {
  const items = await list(data.lang).catch(() => null);
  if (
    items &&
    data.route === "collections" &&
    data.slug &&
    !items.some(
      (p) => p.brand && brandSlug(p.brand) === encodeURIComponent(data.slug!),
    )
  )
    notFound();
  const number = process.env.VIORA_WHATSAPP?.replace(/[+\s-]/g, "") ?? "";
  const settings = {
    phone: /^[1-9]\d{7,14}$/.test(number) ? number : "",
    instagram: process.env.VIORA_INSTAGRAM ?? "",
    facebook: process.env.VIORA_FACEBOOK ?? "",
  };
  return (
    <Store
      key={data.route + data.slug}
      {...data}
      initial={items}
      settings={settings}
    />
  );
}
