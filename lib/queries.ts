import { queryOptions, type QueryFunctionContext } from "@tanstack/react-query";
import type { Product } from "./catalog";
import type { Lang } from "./copy";

class TemporaryError extends Error {
  constructor(readonly budget: AbortSignal) {
    super("Temporary catalog failure");
  }
}

// TanStack clears the failure reason on a new fetch. Carry one time budget
// through the retries of that fetch, even across client-side navigation.
function budget({ client, queryKey }: QueryFunctionContext) {
  const previous = client.getQueryState(queryKey)?.fetchFailureReason;
  return previous instanceof TemporaryError
    ? previous.budget
    : AbortSignal.timeout(150000);
}

// Even instant failures leave a final attempt after two minutes.
const delays = [1, 2, 4, 8, 12, 15, 15, 15, 15, 15, 15, 15];
export const recovery = {
  retry: (count: number, error: Error) =>
    error instanceof TemporaryError &&
    !error.budget.aborted &&
    count < delays.length,
  retryDelay: (count: number) => (delays[count] ?? 15) * 1000,
};

async function request(lang: Lang, signal: AbortSignal, slug?: string) {
  const params = new URLSearchParams({ lang });
  if (slug) params.set("slug", slug);
  let response: Response;
  try {
    response = await fetch("/api/catalog?" + params, {
      cache: "no-store",
      signal,
    });
  } catch {
    throw new TemporaryError(signal);
  }
  if (slug && response.status === 404) return null;
  if (!response.ok) {
    if (
      response.status === 408 ||
      response.status === 429 ||
      response.status >= 500
    )
      throw new TemporaryError(signal);
    throw new Error("Catalog unavailable");
  }
  try {
    const data = await response.json();
    if (slug ? !data?.slug : !Array.isArray(data))
      throw new Error("Invalid response");
    return data;
  } catch {
    throw new TemporaryError(signal);
  }
}

export function listQuery(lang: Lang) {
  return queryOptions({
    queryKey: ["catalog", lang],
    queryFn: (context): Promise<Product[]> => request(lang, budget(context)),
  });
}
export function detailQuery(lang: Lang, slug: string) {
  return queryOptions({
    queryKey: ["product", lang, slug],
    queryFn: (context): Promise<Product | null> =>
      request(lang, budget(context), slug),
  });
}
export function verifyPrices(
  lang: Lang,
  signal: AbortSignal,
): Promise<Product[]> {
  return request(lang, signal);
}
