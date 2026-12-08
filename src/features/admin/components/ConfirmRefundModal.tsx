import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import type { AdminRefundItem } from '../../../types/admin';
import { formatCurrencyVnd } from '../../../utils/format';
import { AdminModalHeader } from './AdminModalHeader';
import { RefundBeneficiaryBox } from './RefundBeneficiaryBox';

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
        <AdminModalHeader
          eyebrow="A / XÁC NHẬN GIAO DỊCH"
          eyebrowColor="#9ff1bd"
          title="Xác nhận đã hoàn tiền"
          subtitle={`Đơn #${refund.orderCode} - ${refund.eventTitle}`}
          closeDisabled={isSubmitting}
          onClose={onClose}
        />

        <RefundBeneficiaryBox refund={refund} />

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
