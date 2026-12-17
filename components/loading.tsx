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
      ) : home ? (
        <>
          <Skeleton className="h-54 sm:h-64 lg:h-76" />
          <div className="wrap flex gap-3 overflow-hidden">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <Skeleton
                key={n}
                className="size-16 shrink-0 rounded-full sm:size-20"
              />
            ))}
          </div>
        </>
      ) : (
        <Skeleton className="wrap h-32" />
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
