import { useMemo, useState } from 'react';
import { AlertBanner, EmptyState, ErrorState, LoadingState } from '../../../components/StateViews';
import type { AdminRefundItem } from '../../../types/admin';
import { normalizeSearchText } from '../../../utils/format';
import { useAdminRefunds } from '../hooks/useAdminRefunds';
import { useAdminPagination } from '../hooks/useAdminPagination';
import { AdminPaginationControls } from '../components/AdminPaginationControls';
import { AdminPageHeader } from '../components/AdminPageHeader';
import { RefundCard } from '../components/RefundCard';
import { BankErrorModal } from '../components/BankErrorModal';
import { ConfirmRefundModal } from '../components/ConfirmRefundModal';

type RefundTab = 'REFUND_PENDING' | 'REFUNDED';

const PAGE_SIZE = 6;

/**
 * Frame 18 — Quản lý hoàn tiền: a CARD list (not a table). Tabs filter by
 * status; the amber bar counts pending requests; each card shows the refund
 * bank (masked account number) and the two Frame 19 actions.
 */
export function AdminRefundsPage() {
  const { refunds, isLoading, error, isSubmitting, reload, confirmRefund, reportBankError } =
    useAdminRefunds();
  const [tab, setTab] = useState<RefundTab>('REFUND_PENDING');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [confirmTarget, setConfirmTarget] = useState<AdminRefundItem | null>(null);
  const [errorTarget, setErrorTarget] = useState<AdminRefundItem | null>(null);

  const pendingCount = useMemo(
    () => refunds.filter((r) => r.status === 'REFUND_PENDING').length,
    [refunds]
  );
  const refundedCount = useMemo(
    () => refunds.filter((r) => r.status === 'REFUNDED').length,
    [refunds]
  );

  const filtered = useMemo(() => {
    const query = normalizeSearchText(search);
    return refunds.filter((refund) => {
      if (refund.status !== tab) return false;
      if (!query) return true;
      return (
        String(refund.orderCode).includes(query) ||
        normalizeSearchText(refund.customerEmail ?? '').includes(query)
      );
    });
  }, [refunds, tab, search]);

  const { pageCount, safePage, pageItems } = useAdminPagination(
    filtered,
    page,
    PAGE_SIZE,
  );

  return (
    <>
      <AdminPageHeader
        eyebrow="NHIP. / HOÀN TIỀN"
        title="Quản lý hoàn tiền"
        subtitle="Đối soát thông tin ngân hàng và xử lý các đơn cần hoàn tiền."
      />

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button
          type="button"
          className={`pill-filter${tab === 'REFUND_PENDING' ? ' active' : ''}`}
          aria-pressed={tab === 'REFUND_PENDING'}
          onClick={() => {
            setTab('REFUND_PENDING');
            setPage(1);
          }}
        >
          Chờ hoàn tiền · REFUND_PENDING · {pendingCount}
        </button>
        <button
          type="button"
          className={`pill-filter${tab === 'REFUNDED' ? ' active' : ''}`}
          aria-pressed={tab === 'REFUNDED'}
          onClick={() => {
            setTab('REFUNDED');
            setPage(1);
          }}
        >
          Đã hoàn tiền · REFUNDED · {refundedCount}
        </button>
      </div>

      <div className="admin-filters">
        <input
          type="search"
          className="field-input"
          placeholder="Tìm theo mã đơn hoặc email khách hàng…"
          value={search}
          aria-label="Tìm theo mã đơn hoặc email khách hàng"
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
      </div>

      {tab === 'REFUND_PENDING' && pendingCount > 0 && (
        <AlertBanner
          variant="warning"
          title={`${pendingCount} yêu cầu đang chờ`}
          description="Bao gồm đơn chuyển khoản QR sau khi hết hạn."
        />
      )}

      {isLoading ? (
        <LoadingState label="Đang tải danh sách hoàn tiền..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void reload()} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title={
            tab === 'REFUND_PENDING'
              ? 'Không có yêu cầu hoàn tiền nào đang chờ'
              : 'Chưa có đơn nào đã hoàn tiền'
          }
          description="Thử thay đổi từ khóa tìm kiếm hoặc chuyển sang tab còn lại."
        />
      ) : (
        <>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {pageItems.map((refund) => (
              <RefundCard
                key={refund.orderCode}
                refund={refund}
                isSubmitting={isSubmitting}
                onConfirm={() => setConfirmTarget(refund)}
                onReportError={() => setErrorTarget(refund)}
              />
            ))}
          </div>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
            Hiển thị {(safePage - 1) * PAGE_SIZE + 1}–
            {Math.min(safePage * PAGE_SIZE, filtered.length)} trong{' '}
            {filtered.length}{' '}
            {tab === 'REFUND_PENDING' ? 'yêu cầu đang chờ' : 'đơn đã hoàn tiền'}
          </p>
          {pageCount > 1 && (
            <AdminPaginationControls
              page={safePage}
              pageCount={pageCount}
              onPageChange={setPage}
            />
          )}
        </>
      )}

      <ConfirmRefundModal
        key={confirmTarget ? `confirm-${confirmTarget.orderCode}` : 'confirm-closed'}
        isOpen={confirmTarget !== null}
        refund={confirmTarget}
        isSubmitting={isSubmitting}
        onClose={() => setConfirmTarget(null)}
        onConfirm={(payload) =>
          confirmTarget ? confirmRefund(confirmTarget.orderCode, payload) : Promise.resolve(false)
        }
      />
      <BankErrorModal
        key={errorTarget ? `bank-error-${errorTarget.orderCode}` : 'bank-error-closed'}
        isOpen={errorTarget !== null}
        refund={errorTarget}
        isSubmitting={isSubmitting}
        onClose={() => setErrorTarget(null)}
        onReport={(reason) =>
          errorTarget ? reportBankError(errorTarget.orderCode, reason) : Promise.resolve(false)
        }
      />
    </>
  );
}
