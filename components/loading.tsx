import { Skeleton } from "@/components/ui/skeleton";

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
export function DetailPlaceholder() {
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

export function ShelfPlaceholder({
  id,
  title,
}: {
  id?: string;
  title: string;
}) {
  return (
    <section id={id} aria-busy="true" className="wrap space-y-4 py-4 lg:py-6">
      <h2 className="flex min-h-11 items-center">{title}</h2>
      <Cards shelf />
    </section>
  );
}
export function RowPlaceholder({
  brands = false,
  title,
}: {
  brands?: boolean;
  title: string;
}) {
  return (
    <section
      id={brands ? "brands" : "categories"}
      aria-busy="true"
      className="wrap space-y-4 py-4 lg:py-6"
    >
      <h2 className="flex min-h-11 items-center">{title}</h2>
      <div className="flex gap-3 overflow-hidden lg:gap-5">
        {Array.from({ length: brands ? 7 : 12 }, (_, i) =>
          brands ? (
            <Skeleton key={i} className="h-48 w-39 shrink-0 sm:w-48 lg:w-56" />
          ) : (
            <div
              key={i}
              className="flex w-19 shrink-0 flex-col items-center gap-2 sm:w-24 lg:w-28"
            >
              <Skeleton className="size-16 rounded-full sm:size-20" />
              <Skeleton className="h-4 w-14" />
            </div>
          ),
        )}
      </div>
    </section>
  );
}
export function GridPlaceholder() {
  return (
    <section aria-busy="true" className="space-y-4">
      <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        <Skeleton className="col-span-2 h-11" />
        <Skeleton className="h-11 lg:col-span-2" />
        <Skeleton className="h-11" />
        {[1, 2, 3].map((n) => (
          <Skeleton key={n} className="hidden h-11 lg:block" />
        ))}
      </div>
      <Skeleton className="h-5 w-40" />
      <Cards />
    </section>
  );
}
