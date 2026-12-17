import { Skeleton } from "@/components/ui/skeleton";
import { cookies } from "next/headers";
import { copy } from "@/lib/copy";
export default async function Loading() {
  const t =
    copy[(await cookies()).get("language")?.value === "ar" ? "ar" : "en"];
  return (
    <main className="space-y-8">
      <p role="status" className="bg-secondary py-5 text-center text-sm">
        {t.loading}
      </p>
      <Skeleton className="h-96" />
      <div className="wrap grid grid-cols-2 gap-6 md:grid-cols-4">
        {[1, 2, 3, 4].map((n) => (
          <Skeleton key={n} className="h-60" />
        ))}
      </div>
    </main>
  );
}
