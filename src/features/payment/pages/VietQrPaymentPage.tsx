import QRCode from 'qrcode';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import iconArrowLeft from '../../../assets/figma/icon-arrow-left.svg';
import iconClock from '../../../assets/figma/icon-clock.svg';
import iconCopy from '../../../assets/figma/icon-copy.svg';
import iconDotGreen from '../../../assets/figma/icon-dot-green.svg';
import iconDownload from '../../../assets/figma/icon-download.svg';
import iconWarn from '../../../assets/figma/icon-warn.svg';
import {
  AlertBanner,
  ConfirmModal,
  ErrorState,
  LoadingState,
} from '../../../components/StateViews';
import { useCountdown } from '../../../hooks/useCountdown';
import { useToast } from '../../../hooks/useToast';
import {
  formatCurrencyVnd,
  formatEventDateShort,
  maskAccountNumber,
} from '../../../utils/format';
import { findBankByBin, ORDER_STATUS_META } from '../../../utils/statusMaps';
import { useOrderPayment } from '../hooks/useOrderPayment';

export function VietQrPaymentPage() {
  const { orderCode } = useParams<{ orderCode: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const {
    order,
    isLoading,
    error,
    isSyncing,
    isCancelling,
    sseConnected,
    reload,
    manualSync,
    syncStatusOnly,
    cancelOrder,
  } = useOrderPayment(orderCode);

  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [showCancelModal, setShowCancelModal] = useState(false);

  const countdownTarget =
    order?.status === 'PAYMENT_PROCESSING'
      ? order.phase === 'CONFIRMING'
        ? order.confirmUntil || order.expiresAt
        : order.expiresAt
      : null;

  const { formatted: countdownFormatted, isExpired } = useCountdown(
    countdownTarget,
    () => {
      void syncStatusOnly();
    }
  );

  const qrRawPayload = order?.paymentInfo?.qrCode || '';
  useEffect(() => {
    let active = true;
    if (!qrRawPayload) {
      setQrDataUrl('');
      return;
    }

    QRCode.toDataURL(qrRawPayload, {
      width: 464,
      margin: 1,
      color: {
        dark: '#0b0e17',
        light: '#ffffff',
      },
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
  }, [qrRawPayload]);

  const copyValue = async (key: string, value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(key);
      showToast(`Đã sao chép ${label}`, 'success');
      window.setTimeout(() => {
        setCopiedField((cur) => (cur === key ? null : cur));
      }, 1800);
    } catch {
      showToast('Không thể sao chép tự động. Vui lòng bôi đen và copy.', 'warning');
    }
  };

  const handleDownloadQr = () => {
    if (!qrDataUrl || !order) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `vietqr-don-${order.orderCode}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleConfirmCancel = async () => {
    const ok = await cancelOrder();
    if (ok) {
      setShowCancelModal(false);
    }
  };

  if (isLoading) {
    return (
      <div className="app-main">
        <LoadingState label="Đang tải thông tin thanh toán VietQR..." minHeight={360} />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="app-main">
        <ErrorState
          message={error || 'Không tìm thấy đơn hàng thanh toán.'}
          onRetry={reload}
        />
      </div>
    );
  }

  const isProcessing = order.status === 'PAYMENT_PROCESSING';
  const isConfirming = isProcessing && order.phase === 'CONFIRMING';
  const statusMeta = ORDER_STATUS_META[order.status];
  const bankMeta = findBankByBin(order.paymentInfo?.bin);
  const seatsSummary =
    order.items.length > 0
      ? order.items.map((item) => item.seatNumber).join(', ')
      : 'Vé đã giữ';

  return (
    <div
      className="app-main"
      style={{ display: 'flex', flexDirection: 'column', gap: 20, alignItems: 'center' }}
    >
      <div style={{ width: '100%', maxWidth: 1000 }}>
        <button
          type="button"
          onClick={() =>
            navigate(order.eventId ? `/events/${order.eventId}` : '/orders')
          }
          style={{
            background: 'transparent',
            border: 'none',
            padding: 0,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 7,
            color: 'var(--text-secondary)',
            fontSize: 13,
            fontWeight: 500,
          }}
        >
          <img src={iconArrowLeft} alt="" width={18} height={18} />
          <span>Quay lại chi tiết đặt vé</span>
        </button>
      </div>

      <section
        className="card"
        style={{
          width: '100%',
          maxWidth: 1000,
          padding: '22px 24px',
          borderRadius: 16,
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
        }}
      >
        {/* Order Header & Timer */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: '1 1 320px' }}>
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                lineHeight: '14px',
                color: 'var(--pink-300)',
              }}
            >
              THANH TOÁN &nbsp;/&nbsp; VIETQR
            </span>
            <h1
              style={{
                margin: 0,
                fontSize: 33,
                fontWeight: 700,
                lineHeight: '42px',
                color: 'var(--text-primary)',
              }}
            >
              Thanh toán đơn hàng #{order.orderCode}
            </h1>
            <p style={{ margin: 0, fontSize: 14, fontWeight: 500, color: 'var(--text-secondary)' }}>
              {order.eventTitle} &nbsp;·&nbsp; {seatsSummary}
              {order.eventStartTime
                ? ` · ${formatEventDateShort(order.eventStartTime)}`
                : ''}
            </p>
          </div>

          {isProcessing ? (
            <div
              style={{
                backgroundColor: '#2a2117',
                border: '1px solid #5d452b',
                borderRadius: 9,
                padding: '9px 14px',
                display: 'flex',
                flexDirection: 'column',
                gap: 3,
                minWidth: 132,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <img src={iconClock} alt="" width={18} height={18} />
                <span
                  style={{
                    fontSize: 23,
                    fontWeight: 700,
                    lineHeight: '30px',
                    color: '#ffcb84',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {countdownFormatted}
                </span>
              </div>
              <span style={{ fontSize: 11, fontWeight: 500, color: '#ffcb84' }}>
                {isConfirming
                  ? 'Đang đối soát giao dịch'
                  : isExpired
                    ? 'Đang kiểm tra hết hạn...'
                    : 'Thời gian còn lại'}
              </span>
            </div>
          ) : (
            <span
              className="badge"
              style={{
                backgroundColor: statusMeta.bg,
                color: statusMeta.color,
                fontSize: 13,
                padding: '8px 14px',
              }}
            >
              {statusMeta.label}
            </span>
          )}
        </div>

        <div style={{ height: 1, backgroundColor: 'var(--border-default)' }} />

        {/* Body according to order status */}
        {isProcessing && order.paymentInfo ? (
          <>
            <div className="vietqr-two-col">
              {/* Left QR Card */}
              <div
                style={{
                  backgroundColor: '#101522',
                  border: '1px solid var(--border-default)',
                  borderRadius: 12,
                  padding: '17px 16px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>
                  Quét bằng ứng dụng ngân hàng
                </h2>

                <div
                  style={{
                    backgroundColor: '#ffffff',
                    borderRadius: 9,
                    padding: '9px 11px 11px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 5,
                  }}
                >
                  <span
                    style={{
                      fontSize: 17,
                      fontWeight: 700,
                      color: '#23325c',
                      lineHeight: '22px',
                    }}
                  >
                    VietQR
                  </span>
                  {qrDataUrl ? (
                    <img
                      src={qrDataUrl}
                      alt={`Mã VietQR đơn hàng ${order.orderCode}`}
                      width={232}
                      height={232}
                      style={{ display: 'block' }}
                    />
                  ) : (
                    <div
                      style={{
                        width: 232,
                        height: 232,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#23325c',
                        fontSize: 13,
                      }}
                    >
                      Đang tạo mã QR...
                    </div>
                  )}
                </div>

                <span style={{ fontSize: 11, fontWeight: 500, color: 'var(--text-secondary)' }}>
                  Hỗ trợ mọi ứng dụng Ngân hàng &amp; Ví điện tử tại Việt Nam
                </span>

                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={!qrDataUrl}
                  onClick={handleDownloadQr}
                  style={{ backgroundColor: '#171e30' }}
                >
                  <img src={iconDownload} alt="" width={18} height={18} />
                  <span>Tải mã QR</span>
                </button>

                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <img src={iconDotGreen} alt="" width={8} height={8} />
                  <span style={{ fontSize: 12, fontWeight: 600, color: '#91e4b2' }}>
                    {sseConnected
                      ? 'Đang kết nối realtime · Tự động cập nhật'
                      : 'Tự động cập nhật khi thanh toán xong'}
                  </span>
                </div>
              </div>

              {/* Right Transfer Info */}
              <div
                style={{
                  backgroundColor: '#101522',
                  border: '1px solid var(--border-default)',
                  borderRadius: 12,
                  padding: '15px 16px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                  minWidth: 0,
                }}
              >
                <h2 style={{ margin: 0, fontSize: 19, fontWeight: 700, color: 'var(--text-primary)' }}>
                  Thông tin chuyển khoản
                </h2>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span
                    style={{
                      backgroundColor: '#202b53',
                      borderRadius: 8,
                      padding: '7px 10px',
                      fontSize: 15,
                      fontWeight: 700,
                      color: '#cfd6ff',
                    }}
                  >
                    ✦ {bankMeta?.bankShortName || `BIN ${order.paymentInfo.bin}`}
                  </span>
                  <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
                    {bankMeta
                      ? `${bankMeta.bankShortName} · ${bankMeta.bankName}`
                      : `Mã ngân hàng ${order.paymentInfo.bin}`}
                  </span>
                </div>

                {/* Account holder */}
                <TransferField
                  label="Chủ tài khoản"
                  value={order.paymentInfo.accountName}
                />

                <div style={{ height: 1, backgroundColor: 'var(--border-default)' }} />

                {/* Account number */}
                <TransferField
                  label="Số tài khoản"
                  value={maskAccountNumber(order.paymentInfo.accountNumber)}
                  copied={copiedField === 'accNo'}
                  onCopy={() =>
                    copyValue(
                      'accNo',
                      order.paymentInfo!.accountNumber,
                      'số tài khoản'
                    )
                  }
                />

                <div style={{ height: 1, backgroundColor: 'var(--border-default)' }} />

                {/* Amount */}
                <TransferField
                  label="Số tiền"
                  value={formatCurrencyVnd(order.paymentInfo.amount)}
                  highlight
                  copied={copiedField === 'amount'}
                  onCopy={() =>
                    copyValue(
                      'amount',
                      String(order.paymentInfo!.amount),
                      'số tiền'
                    )
                  }
                />

                <div style={{ height: 1, backgroundColor: 'var(--border-default)' }} />

                {/* Description */}
                <TransferField
                  label="Nội dung chuyển khoản"
                  value={order.paymentInfo.description}
                  copied={copiedField === 'desc'}
                  onCopy={() =>
                    copyValue(
                      'desc',
                      order.paymentInfo!.description,
                      'nội dung chuyển khoản'
                    )
                  }
                />

                <div style={{ height: 1, backgroundColor: 'var(--border-default)' }} />

                {/* Warning */}
                <div
                  style={{
                    backgroundColor: '#2a2117',
                    border: '1px solid #5d452b',
                    borderRadius: 9,
                    padding: '11px 13px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 11,
                  }}
                >
                  <img src={iconWarn} alt="" width={18} height={18} />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: '#ffcb84' }}>
                      Kiểm tra thông tin trước khi chuyển
                    </span>
                    <span style={{ fontSize: 12, color: '#e5c298' }}>
                      Nhập chính xác số tiền và nội dung chuyển khoản. Chuyển khoản sau khi hết giờ sẽ được chuyển sang hoàn tiền thủ công.
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)' }}>
                {isConfirming
                  ? 'Hệ thống đang xác nhận giao dịch thanh toán của bạn...'
                  : 'Đang chờ nhận chuyển khoản qua VietQR'}
              </span>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={isSyncing || isCancelling}
                  onClick={manualSync}
                >
                  {isSyncing ? 'Đang đồng bộ...' : 'Tôi đã chuyển khoản'}
                </button>
                <button
                  type="button"
                  className="btn btn-danger-soft btn-sm"
                  disabled={isCancelling || isConfirming}
                  onClick={() => setShowCancelModal(true)}
                  title={
                    isConfirming
                      ? 'Không thể hủy đơn khi hệ thống đang đối soát giao dịch'
                      : 'Hủy đơn hàng'
                  }
                >
                  {isCancelling ? 'Đang hủy...' : 'Hủy'}
                </button>
              </div>
            </div>
          </>
        ) : order.status === 'SUCCESS' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <AlertBanner
              variant="success"
              title="Thanh toán thành công!"
              description={`Đơn hàng #${order.orderCode} (${formatCurrencyVnd(order.totalAmount)}) cho sự kiện ${order.eventTitle} đã được xác nhận.`}
            />
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link to="/orders" className="btn btn-primary btn-sm">
                Xem lịch sử đặt vé
              </Link>
              <Link to="/events" className="btn btn-secondary btn-sm">
                Khám phá sự kiện khác
              </Link>
            </div>
          </div>
        ) : order.status === 'REFUND_PENDING' || order.status === 'REFUNDED' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <AlertBanner
              variant={order.status === 'REFUNDED' ? 'info' : 'warning'}
              title={
                order.status === 'REFUNDED'
                  ? 'Đơn hàng đã được hoàn tiền'
                  : 'Đơn hàng đang chờ Admin hoàn tiền thủ công'
              }
              description={
                order.status === 'REFUNDED'
                  ? 'Khoản tiền của đơn hàng này đã được quản trị viên chuyển hoàn về tài khoản ngân hàng của bạn.'
                  : 'Giao dịch chuyển khoản được ghi nhận sau thời gian thanh toán hợp lệ. Hệ thống đã chuyển đơn sang trạng thái chờ hoàn tiền. Vui lòng đảm bảo thông tin ngân hàng hoàn tiền của bạn chính xác.'
              }
            />
            {order.refundBankError && (
              <AlertBanner
                variant="error"
                title={`Lỗi thông tin ngân hàng: ${order.refundBankError}`}
                description="Vui lòng cập nhật lại tài khoản ngân hàng nhận hoàn tiền chính xác."
              />
            )}
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link to="/profile" className="btn btn-primary btn-sm">
                Kiểm tra / Cập nhật ngân hàng hoàn tiền
              </Link>
              <Link to="/orders" className="btn btn-secondary btn-sm">
                Về lịch sử đặt vé
              </Link>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <AlertBanner
              variant="error"
              title={`Đơn hàng ở trạng thái: ${statusMeta.label}`}
              description="Phiên thanh toán này đã kết thúc và các ghế giữ chỗ đã được giải phóng."
            />
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              {order.eventId && (
                <Link to={`/events/${order.eventId}`} className="btn btn-primary btn-sm">
                  Đặt lại vé sự kiện này
                </Link>
              )}
              <Link to="/orders" className="btn btn-secondary btn-sm">
                Xem lịch sử đặt vé
              </Link>
            </div>
          </div>
        )}
      </section>

      <ConfirmModal
        isOpen={showCancelModal}
        title="Hủy đơn thanh toán?"
        description={`Bạn có chắc muốn hủy đơn #${order.orderCode}? Các vé đang giữ sẽ được mở bán lại ngay lập tức.`}
        confirmLabel="Xác nhận hủy đơn"
        cancelLabel="Tiếp tục thanh toán"
        confirmVariant="danger"
        isSubmitting={isCancelling}
        onConfirm={handleConfirmCancel}
        onClose={() => setShowCancelModal(false)}
      />

      <style>{`
        .vietqr-two-col {
          display: grid;
          grid-template-columns: 363px minmax(0, 1fr);
          gap: 20px;
          align-items: start;
        }
        @media (max-width: 860px) {
          .vietqr-two-col {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}

function TransferField({
  label,
  value,
  highlight = false,
  copied = false,
  onCopy,
}: {
  label: string;
  value: string;
  highlight?: boolean;
  copied?: boolean;
  onCopy?: () => void;
}) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        flexWrap: 'wrap',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 3, minWidth: 0 }}>
        <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)' }}>
          {label}
        </span>
        <span
          style={{
            fontSize: highlight ? 19 : 14,
            fontWeight: 700,
            lineHeight: highlight ? '25px' : '18px',
            color: highlight ? 'var(--pink-300)' : 'var(--text-primary)',
            wordBreak: 'break-word',
          }}
        >
          {value}
        </span>
      </div>

      {onCopy && (
        <button
          type="button"
          className="btn btn-secondary btn-xs"
          onClick={onCopy}
          style={{ backgroundColor: '#171e30' }}
        >
          <img src={iconCopy} alt="" width={16} height={16} />
          <span>{copied ? 'Đã chép' : 'Sao chép'}</span>
        </button>
      )}
    </div>
  );
}
