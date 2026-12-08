import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { useToast } from '../../../hooks/useToast';
import type { AdminRefundItem } from '../../../types/admin';
import { formatCurrencyVnd, maskBankAccountNo } from '../../../utils/format';

function BeneficiaryBox({ refund }: { refund: AdminRefundItem }) {
  const bank = refund.refundBank;
  const { showToast } = useToast();
  return (
    <div
      style={{
        backgroundColor: 'var(--bg-input)',
        border: '1px solid var(--border-default)',
        borderRadius: 12,
        padding: 16,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}
    >
      <span
        style={{
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: '0.06em',
          color: 'var(--text-secondary)',
        }}
      >
        TÀI KHOẢN THỤ HƯỞNG
      </span>
      {bank ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13.5 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
            <span style={{ color: 'var(--text-secondary)' }}>Ngân hàng</span>
            <span style={{ fontWeight: 700, textAlign: 'right' }}>
              {bank.bankShortName || bank.bankName}
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
            <span style={{ color: 'var(--text-secondary)' }}>
              Mã ngân hàng (bankBin)
            </span>
            <span style={{ fontWeight: 700 }}>{bank.bankBin}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
            <span style={{ color: 'var(--text-secondary)' }}>Số tài khoản</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontWeight: 700 }}>
                {maskBankAccountNo(bank.bankAccountNo)}
              </span>
              <button
                type="button"
                className="btn btn-secondary btn-xs"
                onClick={() => {
                  void navigator.clipboard
                    ?.writeText(bank.bankAccountNo)
                    .then(() => showToast('Đã sao chép số tài khoản.', 'success'))
                    .catch(() =>
                      showToast('Không thể sao chép tự động.', 'warning')
                    );
                }}
              >
                Sao chép
              </button>
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
            <span style={{ color: 'var(--text-secondary)' }}>Tên chủ tài khoản</span>
            <span style={{ fontWeight: 700, textAlign: 'right' }}>
              {bank.bankAccountName}
            </span>
          </div>
        </div>
      ) : (
        <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-secondary)' }}>
          Khách chưa cập nhật thông tin ngân hàng nhận hoàn tiền.
        </p>
      )}
    </div>
  );
}

/**
 * Frame 19 — Modal A: confirm a manual refund.
 * The QR encodes the transfer details as plain text for quick reference;
 * per the Figma note it is illustrative — "QR minh họa — Không dùng để
 * chuyển tiền" — because the BE provides no VietQR payload for refunds.
 */
export function ConfirmRefundModal({
  isOpen,
  refund,
  isSubmitting,
  onClose,
  onConfirm,
}: {
  isOpen: boolean;
  refund: AdminRefundItem | null;
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: (payload: {
    bankBin: string;
    bankAccountNo: string;
    bankAccountName: string;
    note?: string;
  }) => Promise<boolean>;
}) {
  // Fresh state on every open: the parent remounts this modal with a key
  // (per order), so the initial useState values above do the reset.
  const [note, setNote] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState('');

  useEffect(() => {
    let active = true;
    const bank = refund?.refundBank;
    if (!isOpen || !refund || !bank) return;
    const payload = [
      `HOAN TIEN #${refund.orderCode}`,
      bank.bankShortName || bank.bankName,
      `STK: ${bank.bankAccountNo}`,
      `Chu TK: ${bank.bankAccountName}`,
      `So tien: ${Number(refund.totalAmount)} VND`,
    ].join('\n');
    QRCode.toDataURL(payload, {
      width: 200,
      margin: 1,
      color: { dark: '#0b0e17', light: '#ffffff' },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [isOpen, refund]);

  if (!isOpen || !refund) return null;

  const bank = refund.refundBank;
  const canConfirm = Boolean(bank);

  const handleConfirm = async () => {
    if (!bank) return;
    const trimmedNote = note.trim();
    const ok = await onConfirm({
      bankBin: bank.bankBin,
      bankAccountNo: bank.bankAccountNo,
      bankAccountName: bank.bankAccountName,
      ...(trimmedNote ? { note: trimmedNote } : {}),
    });
    if (ok) onClose();
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <div className="modal-panel">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
          <span className="admin-eyebrow" style={{ color: '#9ff1bd' }}>
            A / XÁC NHẬN GIAO DỊCH
          </span>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
            <h2 style={{ margin: 0, fontSize: 21, fontWeight: 700, lineHeight: '28px' }}>
              Xác nhận đã hoàn tiền
            </h2>
            <button
              type="button"
              aria-label="Đóng"
              disabled={isSubmitting}
              onClick={onClose}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--text-secondary)',
                fontSize: 20,
                lineHeight: 1,
                padding: '2px 6px',
              }}
            >
              ×
            </button>
          </div>
          <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-secondary)' }}>
            Đơn #{refund.orderCode} - {refund.eventTitle}
          </p>
        </div>

        <BeneficiaryBox refund={refund} />

        {bank && (
          <div
            style={{
              backgroundColor: '#0f2a2e',
              border: '1px solid #1f4d54',
              borderRadius: 12,
              padding: 16,
              display: 'flex',
              alignItems: 'center',
              gap: 16,
            }}
          >
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt="Mã QR thông tin chuyển khoản hoàn tiền"
                width={120}
                height={120}
                style={{ borderRadius: 8, flexShrink: 0 }}
              />
            ) : (
              <div
                style={{
                  width: 120,
                  height: 120,
                  borderRadius: 8,
                  backgroundColor: '#fff',
                  flexShrink: 0,
                }}
              />
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                  color: 'var(--teal-text)',
                }}
              >
                SỐ TIỀN CẦN CHUYỂN
              </span>
              <span style={{ fontSize: 24, fontWeight: 700, color: '#fff' }}>
                {formatCurrencyVnd(Number(refund.totalAmount))}
              </span>
              <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                QR minh họa — Không dùng để chuyển tiền
              </span>
            </div>
          </div>
        )}

        <div>
          <label htmlFor="refund-note" className="field-label">
            Ghi chú giao dịch (tùy chọn)
          </label>
          <textarea
            id="refund-note"
            className="field-input"
            rows={3}
            maxLength={255}
            value={note}
            disabled={isSubmitting}
            placeholder="Ví dụ: Đã chuyển khoản, mã giao dịch…"
            onChange={(e) => setNote(e.target.value)}
            style={{ resize: 'vertical' }}
          />
          <p className="field-hint">{note.length} / 255</p>
        </div>

        {!canConfirm && (
          <p style={{ margin: 0, fontSize: 13, color: 'var(--crimson-text)' }}>
            Không thể xác nhận vì đơn này chưa có thông tin ngân hàng của khách.
          </p>
        )}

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
            className="btn btn-teal"
            disabled={isSubmitting || !canConfirm}
            onClick={() => void handleConfirm()}
          >
            {isSubmitting ? 'Đang xử lý…' : 'Xác nhận đã hoàn tiền'}
          </button>
        </div>
      </div>
    </div>
  );
}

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
        <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
          <span className="admin-eyebrow">B / BÁO SAI THÔNG TIN</span>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
            <h2 style={{ margin: 0, fontSize: 21, fontWeight: 700, lineHeight: '28px' }}>
              Báo sai thông tin ngân hàng
            </h2>
            <button
              type="button"
              aria-label="Đóng"
              disabled={isSubmitting}
              onClick={onClose}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--text-secondary)',
                fontSize: 20,
                lineHeight: 1,
                padding: '2px 6px',
              }}
            >
              ×
            </button>
          </div>
          <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-secondary)' }}>
            Đơn #{refund.orderCode} - {refund.eventTitle}
          </p>
        </div>

        <BeneficiaryBox refund={refund} />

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
