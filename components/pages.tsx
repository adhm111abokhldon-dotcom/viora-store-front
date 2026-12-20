import { ChevronLeft, ChevronRight } from "lucide-react";
import { pageNumbers } from "@/lib/pagination";
import { Button } from "./ui/button";
import { useShop } from "./shop";
export function Pages({
  page,
  totalPages,
  go,
}: {
  page: number;
  totalPages: number;
  go: (page: number) => void;
}) {
  const { t } = useShop();
  if (totalPages < 2) return null;
  return (
    <nav
      aria-label={t.pages}
      className="flex items-center justify-between gap-1 border-t pt-5 md:justify-center"
    >
      <Button
        className="max-sm:px-2!"
        variant="utility"
        disabled={page === 1}
        onClick={() => go(page - 1)}
      >
        <ChevronLeft className="rtl:rotate-180" />
        {t.previous}
      </Button>
      <span className="text-sm font-semibold tabular-nums text-accent md:hidden" aria-live="polite">
        {t.page}{" "}
        <bdi>
          {page} / {totalPages}
        </bdi>
      </span>
      <div className="hidden items-center gap-1 md:flex">
        {pageNumbers(page, totalPages).map((n) =>
          typeof n === "number" ? (
            <Button
              key={n}
              aria-label={t.page + " " + n}
              aria-current={n === page ? "page" : undefined}
              className={
                n === page
                  ? "size-11 bg-accent text-accent-foreground hover:bg-accent"
                  : "size-11 hover:bg-accent-soft"
              }
              variant={n === page ? "default" : "ghost"}
              onClick={() => go(n)}
            >
              {n}
            </Button>
          ) : (
            <span key={n} className="px-2">
              …
            </span>
          ),
        )}
      </div>
      <Button
        className="max-sm:px-2!"
        variant="utility"
        disabled={page === totalPages}
        onClick={() => go(page + 1)}
      >
        {t.next}
        <ChevronRight className="rtl:rotate-180" />
      </Button>
    </nav>
  );
}
