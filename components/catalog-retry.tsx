"use client";
import { useEffect, useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { Route } from "@/lib/copy";
import { retryDelays } from "@/lib/retry";
import Loading from "./loading";

export default function CatalogRetry({
  route,
  children,
}: {
  route: Route;
  children: ReactNode;
}) {
  const router = useRouter();
  const [attempt, setAttempt] = useState(0);
  const [pending, startTransition] = useTransition();

  // A successful refresh replaces this component with the populated store.
  useEffect(() => {
    if (pending || attempt >= retryDelays.length) return;
    const timer = setTimeout(() => {
      startTransition(() => {
        setAttempt(attempt + 1);
        router.refresh();
      });
    }, retryDelays[attempt]);
    return () => clearTimeout(timer);
  }, [attempt, pending, router]);

  return pending || attempt < retryDelays.length ? (
    <Loading route={route} />
  ) : (
    children
  );
}
