import iconLock from '../../../assets/figma/icon-lock.svg';
import iconQr from '../../../assets/figma/icon-qr.svg';
import { useCountdown } from '../../../hooks/useCountdown';
import type { SessionSeat } from '../../../types/booking';
import type { EventType, SeatItem, ZoneItem } from '../../../types/event';
import { formatCurrencyVnd, parseSeatLabel } from '../../../utils/format';
import { MAX_TICKETS_PER_SESSION } from '../../../utils/statusMaps';

export function BookingSummaryCard({
  eventTitle,
  eventType,
  isHeldMode,
  isBlocked,
  isSubmitting,
  selectedSeats,
  zones,
  zoneQuantities,
  heldSeats,
  reservedUntil,
  onReserve,
  onStartCheckout,
  onReleaseHold,
  onHoldExpired,
}: {
  eventTitle: string;
  eventType: EventType;
  isHeldMode: boolean;
  isBlocked: boolean;
  isSubmitting: boolean;
  selectedSeats: SeatItem[];
  zones: ZoneItem[];
  zoneQuantities: Record<string, number>;
  heldSeats: SessionSeat[];
  reservedUntil: string | null;
  onReserve: () => void;
  onStartCheckout: () => void;
  onReleaseHold: () => void;
  onHoldExpired: () => void;
}) {
  const { formatted: holdCountdown } = useCountdown(
    isHeldMode ? reservedUntil : null,
    isHeldMode ? onHoldExpired : undefined
  );

  // Build line items cleanly for both draft selection and held state
  const isZone = eventType === 'ZONE_BASED';

  let count = 0;
  let subtotal = 0;

  interface SummaryLine {
    key: string;
    title: string;
    subtitle?: string;
    price: number;
  }

  const lines: SummaryLine[] = [];

  if (isHeldMode) {
    count = heldSeats.length;
    if (isZone) {
      const grouped = new Map<
        string,
        { seatNumbers: string[]; total: number; count: number }
      >();
      for (const s of heldSeats) {
        const zName = s.zone_name || 'Tiêu chuẩn';
        const cur = grouped.get(zName) || { seatNumbers: [], total: 0, count: 0 };
        cur.seatNumbers.push(s.seat_number);
        cur.total += Number(s.price) || 0;
        cur.count += 1;
        grouped.set(zName, cur);
      }
      grouped.forEach((val, zName) => {
        subtotal += val.total;
        lines.push({
          key: zName,
          title: `${zName} × ${val.count}`,
          subtitle: val.seatNumbers.join(', '),
          price: val.total,
        });
      });
    } else {
      for (const s of heldSeats) {
        const parsed = parseSeatLabel(s.seat_number);
        const p = Number(s.price) || 0;
        subtotal += p;
        lines.push({
          key: s.id,
          title: `Ghế ${s.seat_number}`,
          subtitle: s.zone_name
            ? `${parsed ? `Hàng ${parsed.row} · ` : ''}${s.zone_name}`
            : parsed
              ? `Hàng ${parsed.row}`
              : undefined,
          price: p,
        });
      }
    }
  } else if (isZone) {
    for (const z of zones) {
      const qty = zoneQuantities[z.zone_name] || 0;
      if (qty > 0) {
        count += qty;
        const linePrice = qty * (Number(z.price) || 0);
        subtotal += linePrice;
        lines.push({
          key: z.zone_name,
          title: `${z.zone_name} × ${qty}`,
          price: linePrice,
        });
      }
    }
  } else {
    count = selectedSeats.length;
    for (const s of selectedSeats) {
      const parsed = parseSeatLabel(s.seat_number);
      const p = Number(s.price) || 0;
      subtotal += p;
      lines.push({
        key: s.id,
        title: `Ghế ${s.seat_number}`,
        subtitle: s.zone_name
          ? `${parsed ? `Hàng ${parsed.row} · ` : ''}${s.zone_name}`
          : parsed
            ? `Hàng ${parsed.row}`
            : undefined,
        price: p,
      });
    }
  }

  const unitWord = isZone ? 'VÉ' : 'GHẾ';

  return (
    <aside
      className="card"
      style={{
        padding: '20px 21px',
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
        }}
      >
        <h3 style={{ margin: 0, fontSize: 22, fontWeight: 700, lineHeight: '29px' }}>
          {isHeldMode ? 'Vé đã giữ' : 'Chi tiết đặt vé'}
        </h3>
        <span
          className="badge"
          style={{
            backgroundColor: isHeldMode ? '#453321' : '#27294d',
            color: isHeldMode ? '#ffcb84' : '#c6c7ff',
          }}
        >
          {count}/{MAX_TICKETS_PER_SESSION} {unitWord}
        </span>
      </div>

      <p style={{ margin: 0, fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)' }}>
        {eventTitle}
      </p>

      <div style={{ height: 1, backgroundColor: 'var(--border-default)' }} />

      {lines.length === 0 ? (
        <p style={{ margin: '6px 0', fontSize: 13, color: 'var(--text-secondary)' }}>
          {isZone
            ? 'Hãy chọn số lượng vé theo hạng ở cột bên trái (tối đa 4 vé).'
            : 'Hãy bấm chọn ghế trống trên sơ đồ bên trái (tối đa 4 ghế).'}
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
          {lines.map((line) => (
            <div
              key={line.key}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
                  {line.title}
                </span>
                {line.subtitle && (
                  <span
                    style={{
                      fontSize: 12,
                      color: isHeldMode ? 'var(--amber-text)' : 'var(--text-secondary)',
                    }}
                  >
                    {line.subtitle}
                  </span>
                )}
              </div>
              <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>
                {formatCurrencyVnd(line.price)}
              </span>
            </div>
          ))}
        </div>
      )}

      <div style={{ height: 1, backgroundColor: 'var(--border-default)' }} />

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: 13,
        }}
      >
        <span style={{ color: 'var(--text-secondary)' }}>Tạm tính</span>
        <span style={{ fontWeight: 500, color: 'var(--text-primary)' }}>
          {formatCurrencyVnd(subtotal)}
        </span>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: 13,
        }}
      >
        <span style={{ color: 'var(--text-secondary)' }}>Phí tiện ích / VAT</span>
        <span style={{ fontWeight: 500, color: 'var(--text-primary)' }}>0 đ</span>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>
          Tổng thanh toán
        </span>
        <span style={{ fontSize: 23, fontWeight: 700, color: 'var(--pink-300)' }}>
          {formatCurrencyVnd(subtotal)}
        </span>
      </div>

      {isHeldMode ? (
        <>
          <button
            type="button"
            className="btn btn-primary"
            disabled={isSubmitting || heldSeats.length === 0}
            onClick={onStartCheckout}
            style={{ width: '100%' }}
          >
            <img src={iconQr} alt="" width={18} height={18} />
            <span>
              {isSubmitting
                ? 'Đang tạo mã QR...'
                : `Thanh toán QR • ${formatCurrencyVnd(subtotal)}`}
            </span>
          </button>

          {reservedUntil && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: 12,
              }}
            >
              <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
                Thời gian giữ chỗ còn lại
              </span>
              <span style={{ color: 'var(--amber-text)', fontSize: 14, fontWeight: 700 }}>
                {holdCountdown}
              </span>
            </div>
          )}

          <button
            type="button"
            className="btn btn-secondary"
            disabled={isSubmitting}
            onClick={onReleaseHold}
            style={{ width: '100%', backgroundColor: '#171e30' }}
          >
            {isSubmitting ? 'Đang xử lý...' : 'Hủy giữ vé / Chọn lại'}
          </button>
        </>
      ) : (
        <>
          <button
            type="button"
            className="btn btn-primary"
            disabled={isSubmitting || isBlocked || count === 0}
            onClick={onReserve}
            style={{ width: '100%' }}
          >
            {isSubmitting ? 'Đang giữ chỗ...' : 'Giữ chỗ ngay'}
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <img src={iconLock} alt="" width={18} height={18} />
            <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)' }}>
              Vé chỉ được giữ sau khi bạn xác nhận.
            </span>
          </div>
        </>
      )}
    </aside>
  );
}
