import { RefreshCw } from "lucide-react";
import { useShop } from "./shop";
import { Button } from "./ui/button";
import { Skeleton } from "./ui/skeleton";
export function Retry({ retry }: { retry?: () => void }) {
  const { t, catalog } = useShop();
  return (
    <div role="alert" className="space-y-4 bg-muted p-8 text-center">
      <p className="text-destructive">{t.error}</p>
      <Button onClick={retry ?? (() => catalog.refetch())}>
        <RefreshCw />
        {t.retry}
      </Button>
    </div>
  );
}

export function CatalogPending() {
  const { catalog } = useShop();
  return catalog.isError ? <Retry /> : <Skeleton className="h-52" />;
}
