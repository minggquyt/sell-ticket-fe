import { useState } from 'react';
import type { AdminRefundItem } from '../../../types/admin';
import { AdminModalHeader } from './AdminModalHeader';
import { RefundBeneficiaryBox } from './RefundBeneficiaryBox';

/** Frame 19 — Modal B: report wrong refund bank info (reason 3–255 chars). */
export function BankErrorModal({
  isOpen,
  refund,
  isSubmitting,
  onClose,
  onReport,
}: {
  isOpen: boolean;
  refund: AdminRefundItem | null;
  isSubmitting: boolean;
  onClose: () => void;
  onReport: (reason: string) => Promise<boolean>;
}) {
  // Fresh state on every open: the parent remounts this modal with a key
  // (per order), so the initial useState values above do the reset.
  const [reason, setReason] = useState('');
  const [fieldError, setFieldError] = useState<string | null>(null);

  if (!isOpen || !refund) return null;

  const trimmed = reason.trim();
  const isValid = trimmed.length >= 3 && trimmed.length <= 255;

  const handleSubmit = async () => {
    if (!isValid) {
      setFieldError('Lý do phải từ 3 đến 255 ký tự.');
      return;
    }
    const ok = await onReport(trimmed);
    if (ok) onClose();
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <div className="modal-panel">
        <AdminModalHeader
          eyebrow="B / BÁO SAI THÔNG TIN"
          title="Báo sai thông tin ngân hàng"
          subtitle={`Đơn #${refund.orderCode} - ${refund.eventTitle}`}
          closeDisabled={isSubmitting}
          onClose={onClose}
        />

        <RefundBeneficiaryBox refund={refund} />

        <div>
          <label htmlFor="bank-error-reason" className="field-label">
            Lý do sai thông tin (3–255 ký tự) *
          </label>
          <textarea
            id="bank-error-reason"
            className="field-input"
            rows={3}
            maxLength={255}
            value={reason}
            disabled={isSubmitting}
            placeholder="Ví dụ: Tên chủ tài khoản không khớp với số tài khoản"
            onChange={(e) => {
              setReason(e.target.value);
              setFieldError(null);
            }}
            style={{ resize: 'vertical' }}
          />
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
            }}
          >
            {fieldError ? (
              <p className="field-error" style={{ marginTop: 5 }}>
                {fieldError}
              </p>
            ) : (
              <span />
            )}
            <span className="field-hint">{reason.length} / 255</span>
          </div>
        </div>

        <div
          style={{
            backgroundColor: 'var(--amber-bg)',
            border: '1px solid var(--amber-border)',
            borderRadius: 11,
            padding: '12px 16px',
            fontSize: 13,
            lineHeight: '18px',
            color: 'var(--amber-text)',
          }}
        >
          Khách sẽ được yêu cầu cập nhật lại tài khoản ngân hàng trước khi có thể
          tiếp tục hoàn tiền.
        </div>

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={isSubmitting}
            onClick={onClose}
          >
            Hủy
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={isSubmitting || !isValid}
            onClick={() => void handleSubmit()}
          >
            {isSubmitting ? 'Đang gửi…' : 'Gửi thông báo sai thông tin'}
          </button>
        </div>
      </div>
    </div>
  );
}
