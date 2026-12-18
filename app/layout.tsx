import "./globals.css";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Toaster } from "@/components/ui/sonner";
export const metadata: Metadata = {
  title: "Viora",
  icons: { icon: "/logo%20icon.svg" },
  description:
    "Viora skincare in Lebanon. Explore products by brand and order as a guest through WhatsApp.",
};
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const rtl = (await cookies()).get("language")?.value === "ar";
  return (
    <html lang={rtl ? "ar" : "en"} dir={rtl ? "rtl" : "ltr"}>
      <body>
        {children}
        <Toaster position="top-center" dir={rtl ? "rtl" : "ltr"} />
      </body>
    </html>
  );
}
