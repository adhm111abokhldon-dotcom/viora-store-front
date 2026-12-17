import { Skeleton } from "@/components/ui/skeleton";
import { cookies } from "next/headers";
import { copy } from "@/lib/copy";
export default async function Loading({
  detail = false,
  home = false,
}: {
  detail?: boolean;
  home?: boolean;
}) {
  const t =
    copy[(await cookies()).get("language")?.value === "ar" ? "ar" : "en"];
  return (
    <main className="space-y-8">
      <p role="status" className="bg-secondary py-5 text-center text-sm">
        {t.loading}
      </p>
      {detail ? (
        <div className="wrap grid items-center gap-4 md:grid-cols-2 md:gap-8">
          <Skeleton className="mx-auto aspect-square w-full max-w-72 sm:max-w-sm lg:max-w-md xl:max-w-lg" />
          <div className="space-y-4">
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-14" />
            <Skeleton className="h-10 w-24" />
            <Skeleton className="h-16" />
            <Skeleton className="h-12" />
          </div>
        </div>
      ) : (
        <Skeleton className={home ? "h-44 lg:h-64" : "wrap h-32"} />
      )}
      {detail ? (
        <Skeleton className="wrap h-44" />
      ) : (
        <div className="wrap grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {[1, 2, 3, 4, 5].map((n) => (
            <div key={n} className="space-y-3">
              <Skeleton className="aspect-square" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-8" />
              <Skeleton className="h-11" />
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
