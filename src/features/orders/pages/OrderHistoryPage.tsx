import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import iconWarnPink from '../../../assets/figma/icon-warn-pink.svg';
import { EmptyState, ErrorState, LoadingState } from '../../../components/StateViews';
import type { OrderHistoryItem } from '../../../types/order';
import { formatCurrencyVnd, formatOrderCreatedAt } from '../../../utils/format';
import { ORDER_STATUS_META } from '../../../utils/statusMaps';
import { useOrderHistory, type HistoryFilterKey } from '../hooks/useOrderHistory';

const FILTER_TABS: Array<{ key: HistoryFilterKey; label: string }> = [
  { key: 'ALL', label: 'Tất cả' },
  { key: 'PAYMENT_PROCESSING', label: 'Đang thanh toán' },
  { key: 'SUCCESS', label: 'Thành công' },
  { key: 'REFUND', label: 'Hoàn tiền' },
  { key: 'CLOSED', label: 'Đã hủy / Hết hạn' },
];

function formatTicketSummary(order: OrderHistoryItem): string {
  if (!order.items || order.items.length === 0) return '—';
  if (order.eventType === 'ZONE_BASED') {
    const counts = new Map<string, number>();
    for (const item of order.items) {
      const zone = item.zoneName || item.seatNumber;
      counts.set(zone, (counts.get(zone) || 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([zone, count]) => `${zone} × ${count}`)
      .join(', ');
  }
  return order.items.map((item) => item.seatNumber).join(', ');
}

export function OrderHistoryPage() {
  const {
    filteredOrders,
    filter,
    setFilter,
    isLoading,
    error,
    reload,
  } = useOrderHistory();

  return (
    <div className="app-main" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
        <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--pink-300)' }}>
          TÀI KHOẢN &nbsp;/&nbsp; ĐƠN HÀNG
        </span>
        <h1
          style={{
            margin: 0,
            fontSize: 40,
            fontWeight: 700,
            lineHeight: '50px',
            color: 'var(--text-primary)',
          }}
        >
          Lịch sử đặt vé
        </h1>
        <p style={{ margin: 0, fontSize: 15, color: 'var(--text-secondary)' }}>
          Theo dõi vé đã đặt, tiếp tục thanh toán hoặc kiểm tra trạng thái hoàn tiền.
        </p>
      </div>

      {/* Filter Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {FILTER_TABS.map((tab) => {
            const active = filter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                style={{
                  backgroundColor: active ? '#35213a' : 'var(--bg-card)',
                  border: `1px solid ${active ? '#633051' : 'var(--border-default)'}`,
                  borderRadius: 8,
                  padding: '8px 12px',
                  fontSize: 13,
                  fontWeight: 600,
                  color: active ? '#ffabd3' : 'var(--text-secondary)',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)' }}>
          {String(filteredOrders.length).padStart(2, '0')} đơn hàng · Mới nhất trước
        </span>
      </div>

      {/* Content states */}
      {isLoading ? (
        <LoadingState label="Đang tải lịch sử đơn hàng..." />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : filteredOrders.length === 0 ? (
        <EmptyState
          title="Chưa có đơn hàng nào"
          description={
            filter === 'ALL'
              ? 'Bạn chưa có đơn đặt vé nào. Hãy khám phá các sự kiện đang mở bán!'
              : 'Không có đơn hàng nào ở trạng thái đã chọn.'
          }
          action={
            filter === 'ALL' ? (
              <Link to="/events" className="btn btn-primary btn-sm">
                Khám phá sự kiện
              </Link>
            ) : (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setFilter('ALL')}
              >
                Xem tất cả đơn hàng
              </button>
            )
          }
        />
      ) : (
        <div className="card" style={{ overflow: 'hidden', borderRadius: 14 }}>
          <div style={{ width: '100%', overflowX: 'auto' }}>
            <table className="orders-table">
              <thead>
                <tr>
                  <th>Mã đơn</th>
                  <th>Sự kiện</th>
                  <th>Ngày đặt</th>
                  <th>Ghế / Hạng vé</th>
                  <th>Tổng tiền</th>
                  <th>Trạng thái</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => {
                  const statusMeta = ORDER_STATUS_META[order.status];
                  const showLateRefundWarning =
                    order.status === 'REFUND_PENDING' && !order.refundBankError;

                  return (
                    <Fragment key={order.orderCode}>
                      <tr>
                        <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>
                          #{order.orderCode}
                        </td>
                        <td style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                          {order.eventTitle}
                        </td>
                        <td style={{ color: 'var(--text-secondary)' }}>
                          {formatOrderCreatedAt(order.createdAt)}
                        </td>
                        <td style={{ color: 'var(--text-secondary)' }}>
                          {formatTicketSummary(order)}
                        </td>
                        <td style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                          {formatCurrencyVnd(order.totalAmount)}
                        </td>
                        <td>
                          <span
                            className="badge"
                            style={{
                              backgroundColor: statusMeta.bg,
                              color: statusMeta.color,
                              padding: '6px 9px',
                              borderRadius: 7,
                              fontSize: 12,
                            }}
                          >
                            {statusMeta.label}
                          </span>
                        </td>
                        <td>
                          {order.status === 'PAYMENT_PROCESSING' ? (
                            <Link
                              to={`/payment/${order.orderCode}`}
                              className="btn btn-primary btn-xs"
                            >
                              Tiếp tục thanh toán QR
                            </Link>
                          ) : order.status === 'REFUND_PENDING' ? (
                            <Link
                              to="/profile"
                              className="btn btn-secondary btn-xs"
                              style={{ backgroundColor: '#171e30' }}
                            >
                              Cập nhật ngân hàng
                            </Link>
                          ) : (
                            <span style={{ color: 'var(--text-secondary)' }}>—</span>
                          )}
                        </td>
                      </tr>

                      {/* Inline alert when Admin rejected bank info */}
                      {order.refundBankError && (
                        <tr className="order-alert-row">
                          <td colSpan={7}>
                            <div
                              style={{
                                backgroundColor: 'var(--crimson-bg)',
                                border: '1px solid var(--crimson-border)',
                                borderRadius: 9,
                                padding: '11px 13px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: 11,
                              }}
                            >
                              <img src={iconWarnPink} alt="" width={18} height={18} />
                              <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                                <span
                                  style={{
                                    fontSize: 13,
                                    fontWeight: 700,
                                    color: 'var(--crimson-text)',
                                  }}
                                >
                                  Không thể hoàn tiền: {order.refundBankError}
                                </span>
                                <span style={{ fontSize: 12, color: 'var(--crimson-text-soft)' }}>
                                  Kiểm tra tên đã đăng ký với ngân hàng rồi cập nhật thông tin nhận hoàn tiền.
                                </span>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}

                      {/* Helpful warning for REFUND_PENDING due to late transfer */}
                      {showLateRefundWarning && (
                        <tr className="order-alert-row">
                          <td colSpan={7}>
                            <div
                              style={{
                                backgroundColor: '#292117',
                                border: '1px solid #5e452b',
                                borderRadius: 9,
                                padding: '10px 13px',
                                fontSize: 12.5,
                                color: '#e0bc8a',
                              }}
                            >
                              <strong style={{ color: '#ffcb84' }}>
                                Giao dịch chuyển khoản trễ hạn:
                              </strong>{' '}
                              Đơn hàng đã chuyển sang chờ Admin hoàn tiền thủ công. Vui lòng đảm bảo tài khoản ngân hàng hoàn tiền của bạn đã được cấu hình chính xác.
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <style>{`
        .orders-table {
          width: 100%;
          border-collapse: collapse;
          min-width: 860px;
          text-align: left;
        }
        .orders-table thead tr {
          background-color: #171e30;
          border-bottom: 1px solid var(--border-default);
        }
        .orders-table th {
          padding: 13px 17px;
          font-size: 12px;
          font-weight: 700;
          color: var(--text-secondary);
          white-space: nowrap;
        }
        .orders-table tbody tr {
          border-top: 1px solid var(--border-default);
        }
        .orders-table tbody tr:first-child {
          border-top: none;
        }
        .orders-table tbody tr.order-alert-row {
          border-top: none;
        }
        .orders-table td {
          padding: 13px 17px;
          font-size: 13px;
          vertical-align: middle;
        }
        .orders-table tbody tr.order-alert-row td {
          padding-top: 0;
          padding-bottom: 13px;
        }
      `}</style>
    </div>
  );
}
