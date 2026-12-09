/**
 * The prev / current / next button group shared by the admin list pages.
 * The surrounding "Hiển thị a–b trong N …" text stays in each page
 * because its wording differs per page.
 */
export function AdminPaginationControls({
  page,
  pageCount,
  onPageChange,
}: {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <button
        type="button"
        className="btn btn-secondary btn-xs"
        disabled={page <= 1}
        aria-label="Trang trước"
        onClick={() => onPageChange(Math.max(1, page - 1))}
      >
        &lt;
      </button>
      <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{page}</span>
      <button
        type="button"
        className="btn btn-secondary btn-xs"
        disabled={page >= pageCount}
        aria-label="Trang sau"
        onClick={() => onPageChange(Math.min(pageCount, page + 1))}
      >
        &gt;
      </button>
    </div>
  );
}
