/**
 * Shared pagination for the admin list pages (events, tickets, refunds).
 * Was copy-pasted identically in all three pages: page count from the
 * filtered list, a clamped current page, and the current page's slice.
 */
export function useAdminPagination<T>(items: T[], page: number, pageSize: number) {
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const pageItems = items.slice((safePage - 1) * pageSize, safePage * pageSize);
  return { pageCount, safePage, pageItems };
}
