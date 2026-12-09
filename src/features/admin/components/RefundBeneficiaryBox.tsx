import { useToast } from '../../../hooks/useToast';
import type { AdminRefundItem } from '../../../types/admin';
import { maskBankAccountNo } from '../../../utils/format';

/** Bank account that will receive the refund. Shared by both refund modals. */
export function RefundBeneficiaryBox({ refund }: { refund: AdminRefundItem }) {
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
