// Compatibility adapter until the public storefront returns a page envelope.
export const pageSize = 12;
export function paginate<T>(results: T[], raw: string | null) {
  const total = results.length,
    totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page =
    raw && /^[1-9]\d*$/.test(raw) ? Math.min(Number(raw), totalPages) : 1;
  const start = (page - 1) * pageSize;
  return {
    items: results.slice(start, start + pageSize),
    page,
    total,
    totalPages,
    limit: pageSize,
  };
}
export function pageNumbers(page: number, last: number) {
  const start = Math.max(2, Math.min(page - 1, last - 3)),
    end = Math.min(last - 1, start + 2);
  const range: (number | string)[] = [1];
  if (start > 2) range.push("before");
  for (let i = start; i <= end; i++) range.push(i);
  if (end < last - 1) range.push("after");
  if (last > 1) range.push(last);
  return range;
}
