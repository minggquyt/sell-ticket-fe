import type { AdminRefundItem } from '../../../types/admin';
import { formatCurrencyVnd, maskBankAccountNo } from '../../../utils/format';
import { ORDER_STATUS_META } from '../../../utils/statusMaps';

/**
 * One refund request card (Frame 18): order code + tags + refund amount,
 * event / customer / bank info, and the two Frame 19 actions for pending
 * requests (or the completed-refund note for refunded ones).
 */
export function RefundCard({
  refund,
  isSubmitting,
  onConfirm,
  onReportError,
}: {
  refund: AdminRefundItem;
  isSubmitting: boolean;
  onConfirm: () => void;
  onReportError: () => void;
}) {
  const meta = ORDER_STATUS_META[refund.status];
  const bank = refund.refundBank;
  const canConfirm =
    refund.status === 'REFUND_PENDING' && !refund.refundBankError && Boolean(bank);

  return (
    <article className="card" style={{ padding: 20 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
          marginBottom: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 17, fontWeight: 700 }}>#{refund.orderCode}</span>
          {refund.refundBankError ? (
            <span
              className="badge"
              style={{ backgroundColor: '#40232d', color: '#ffb7bf' }}
            >
              Đã báo sai thông tin TK
            </span>
          ) : refund.status === 'REFUND_PENDING' ? (
            <span
              className="badge"
              style={{ backgroundColor: '#462f20', color: '#ffcb84' }}
            >
              Chuyển khoản QR trễ hạn
            </span>
          ) : null}
          <span
            className="badge"
            style={{ backgroundColor: meta.bg, color: meta.color }}
          >
            {meta.label}
          </span>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div
            style={{
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: '0.05em',
              color: 'var(--text-secondary)',
            }}
          >
            SỐ TIỀN HOÀN
          </div>
          <div style={{ fontSize: 18, fontWeight: 700 }}>
            {formatCurrencyVnd(Number(refund.totalAmount))}
          </div>
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 4,
          fontSize: 13.5,
          marginBottom: 14,
        }}
      >
        <span style={{ fontWeight: 600 }}>{refund.eventTitle}</span>
        <span style={{ color: 'var(--text-secondary)' }}>
          {refund.customerName ?? '—'}
          {refund.customerEmail ? ` · ${refund.customerEmail}` : ''}
        </span>
        {bank ? (
          <span style={{ color: 'var(--text-secondary)' }}>
            {bank.bankShortName || bank.bankName} ·{' '}
            {maskBankAccountNo(bank.bankAccountNo)} · {bank.bankAccountName}
          </span>
        ) : (
          <span style={{ color: 'var(--text-secondary)' }}>
            Chưa có thông tin ngân hàng nhận hoàn tiền.
          </span>
        )}
        {refund.refundBankError && (
          <span style={{ color: 'var(--crimson-text)' }}>
            Lý do đã báo: {refund.refundBankError}
          </span>
        )}
      </div>

      {refund.status === 'REFUND_PENDING' ? (
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-teal btn-sm"
            disabled={!canConfirm || isSubmitting}
            title={
              refund.refundBankError
                ? 'Đơn đang bị báo sai thông tin ngân hàng — khách cần cập nhật lại trước khi xác nhận.'
                : !bank
                  ? 'Đơn chưa có thông tin ngân hàng của khách.'
                  : undefined
            }
            onClick={onConfirm}
          >
            Xác nhận hoàn tiền
          </button>
          <button
            type="button"
            className="btn btn-danger-soft btn-sm"
            disabled={isSubmitting}
            onClick={onReportError}
          >
            Báo sai thông tin TK
          </button>
        </div>
      ) : (
        refund.refundSnapshot && (
          <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
            Đã hoàn về {maskBankAccountNo(refund.refundSnapshot.bankAccountNo)}
            {refund.refundSnapshot.bankAccountName
              ? ` · ${refund.refundSnapshot.bankAccountName}`
              : ''}
            {refund.refundSnapshot.note
              ? ` · Ghi chú: ${refund.refundSnapshot.note}`
              : ''}
          </p>
        )
      )}
    </article>
  );
}
