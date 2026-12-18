import { Skeleton } from "@/components/ui/skeleton";
import { cookies } from "next/headers";
import { copy, type Route } from "@/lib/copy";

function CardPlaceholder({ shelf }: { shelf: boolean }) {
  return (
    <div
      className={
        shelf
          ? "shrink-0 space-y-2 w-[calc(46%_-_12px)] sm:w-[calc(31%_-_12px)] lg:w-[calc(23%_-_20px)] xl:w-[calc(21.5%_-_20px)]"
          : "space-y-2"
      }
    >
      <Skeleton className="aspect-square max-h-72" />
      <Skeleton className="mt-3 h-5 w-1/2" />
      <Skeleton className="h-11" />
      <Skeleton className="h-6 w-2/3" />
      <Skeleton className="h-12" />
    </div>
  );
}
function Cards({ shelf = false }: { shelf?: boolean }) {
  return (
    <div
      className={
        shelf
          ? "flex gap-3 overflow-hidden lg:gap-5"
          : "grid grid-cols-2 gap-x-3 gap-y-7 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-5 xl:grid-cols-5"
      }
    >
      {Array.from({ length: shelf ? 5 : 10 }, (_, i) => (
        <CardPlaceholder key={i} shelf={shelf} />
      ))}
    </div>
  );
}
function DetailPlaceholder() {
  return (
    <>
      <div className="mx-auto grid max-w-6xl items-center gap-4 md:grid-cols-2 md:gap-8 xl:gap-14">
        <div className="mx-auto w-full max-w-72 sm:max-w-sm lg:max-w-md xl:max-w-lg">
          <Skeleton className="aspect-square" />
          <div className="mt-3 flex justify-center gap-2">
            {[1, 2, 3].map((n) => (
              <Skeleton key={n} className="size-14" />
            ))}
          </div>
        </div>
        <div className="space-y-4">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-14" />
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-16" />
          <div className="flex gap-3">
            <Skeleton className="h-12 w-32" />
            <Skeleton className="h-12 grow" />
          </div>
          <Skeleton className="h-10 w-2/3" />
        </div>
      </div>
      {[1, 2, 3].map((n) => (
        <Skeleton key={n} className="mx-auto h-12 max-w-6xl" />
      ))}
    </>
  );
}
export default async function Loading({ route }: { route: Route }) {
  const t =
    copy[(await cookies()).get("language")?.value === "ar" ? "ar" : "en"];
  return (
    <main>
      <p
        role="status"
        className="flex min-h-8 items-center justify-center bg-primary text-xs text-primary-foreground"
      >
        {t.loading}
      </p>
      <div aria-hidden="true">
        <div className="wrap flex h-16 items-center justify-between border-b lg:h-header">
          <Skeleton className="h-6 w-12 lg:h-12 lg:w-40" />
          <Skeleton className="h-9 w-28 lg:w-1/3" />
          <Skeleton className="h-6 w-16" />
        </div>
        {route === "home" ? (
          <>
            <Skeleton className="h-54 rounded-none sm:h-64 lg:h-76" />
            <div className="wrap space-y-4 py-4">
              <Skeleton className="h-10 w-32" />
              <div className="flex gap-3 overflow-hidden lg:gap-5">
                {Array.from({ length: 10 }, (_, i) => (
                  <div
                    key={i}
                    className="flex w-19 shrink-0 flex-col items-center gap-2 sm:w-24 lg:w-28"
                  >
                    <Skeleton className="size-16 rounded-full sm:size-20" />
                    <Skeleton className="h-4 w-14" />
                  </div>
                ))}
              </div>
              <Skeleton className="mt-8 h-11 w-44" />
              <Cards shelf />
            </div>
          </>
        ) : (
          <div className="wrap space-y-5 pt-4">
            <Skeleton className="h-5 w-48" />
            {route === "products" ? (
              <DetailPlaceholder />
            ) : (
              <>
                <Skeleton className="h-10 w-52" />
                {route === "collections" || route === "search" ? (
                  <>
                    <div className="grid grid-cols-2 gap-2 border-y py-3 lg:grid-cols-4">
                      <Skeleton className="col-span-2 h-11" />
                      <Skeleton className="h-11 lg:col-span-2" />
                      <Skeleton className="h-11" />
                      {[1, 2, 3].map((n) => (
                        <Skeleton key={n} className="hidden h-11 lg:block" />
                      ))}
                    </div>
                    <Skeleton className="h-5 w-40" />
                    <Cards />
                  </>
                ) : (
                  <Skeleton className="h-56 max-w-2xl" />
                )}
              </>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
