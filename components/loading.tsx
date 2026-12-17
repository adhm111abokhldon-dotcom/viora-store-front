import { Skeleton } from "@/components/ui/skeleton";
export default function Loading() {
  return (
    <main className="space-y-8">
      <Skeleton className="h-24" />
      <Skeleton className="h-96" />
      <div className="wrap grid grid-cols-2 gap-6 md:grid-cols-4">
        {[1, 2, 3, 4].map((n) => (
          <Skeleton key={n} className="h-60" />
        ))}
      </div>
    </main>
  );
}
