import { useMemo } from 'react';
import iconInfo from '../../../assets/figma/icon-info.svg';
import stageCurve from '../../../assets/figma/stage-curve.svg';
import type { SeatItem, SeatStatus } from '../../../types/event';
import {
  compareSeatRows,
  formatCurrencyVnd,
  parseSeatLabel,
} from '../../../utils/format';
import { MAX_TICKETS_PER_SESSION } from '../../../utils/statusMaps';

interface SeatVisualStyle {
  bg: string;
  border: string;
  color: string;
  fontWeight: number;
}

const SEAT_STYLES: Record<SeatStatus | 'SELECTED', SeatVisualStyle> = {
  AVAILABLE: {
    bg: '#29344b',
    border: '#62718e',
    color: '#e0e7f5',
    fontWeight: 500,
  },
  SOLD: {
    bg: '#222737',
    border: '#343c51',
    color: '#adb6cb',
    fontWeight: 500,
  },
  RESERVED: {
    bg: '#523b24',
    border: '#8a673f',
    color: '#ffcf95',
    fontWeight: 700,
  },
  PAYMENT_PROCESSING: {
    bg: '#373872',
    border: '#696bc1',
    color: '#e0e0ff',
    fontWeight: 700,
  },
  SELECTED: {
    bg: '#ec4899',
    border: '#ec4899',
    color: '#190e1c',
    fontWeight: 700,
  },
};

export function SeatMapGrid({
  seats,
  selectedSeatIds,
  heldSeatIds,
  currentUserId,
  isHeldMode,
  isDisabled,
  onToggleSeat,
}: {
  seats: SeatItem[];
  selectedSeatIds: string[];
  heldSeatIds: string[];
  currentUserId?: string;
  isHeldMode: boolean;
  isDisabled: boolean;
  onToggleSeat: (seat: SeatItem) => void;
}) {
  const selectedSet = useMemo(() => new Set(selectedSeatIds), [selectedSeatIds]);
  const heldSet = useMemo(() => new Set(heldSeatIds), [heldSeatIds]);

  const { rows, columns, seatLookup, unparsedSeats } = useMemo(() => {
    const rowSet = new Set<string>();
    const colSet = new Set<number>();
    const lookup = new Map<string, SeatItem>();
    const extra: SeatItem[] = [];

    for (const s of seats) {
      const parsed = parseSeatLabel(s.seat_number);
      if (!parsed) {
        extra.push(s);
        continue;
      }
      rowSet.add(parsed.row);
      colSet.add(parsed.col);
      lookup.set(`${parsed.row}:${parsed.col}`, s);
    }

    const sortedRows = Array.from(rowSet).sort(compareSeatRows);
    const sortedCols = Array.from(colSet).sort((a, b) => a - b);

    return {
      rows: sortedRows,
      columns: sortedCols,
      seatLookup: lookup,
      unparsedSeats: extra,
    };
  }, [seats]);

  const aisleAfterIndex = columns.length >= 8 ? Math.floor(columns.length / 2) - 1 : -1;
  const maxReached = selectedSeatIds.length >= MAX_TICKETS_PER_SESSION;

  return (
    <div
      className="card"
      style={{
        padding: '20px 22px',
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
        minWidth: 0,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        <h3 style={{ margin: 0, fontSize: 22, fontWeight: 700, lineHeight: '29px' }}>
          Chọn vị trí của bạn
        </h3>
        <span
          className="badge"
          style={{ backgroundColor: '#27294d', color: '#c6c7ff' }}
        >
          SƠ ĐỒ NHÀ HÁT
        </span>
      </div>

      {/* Info strip */}
      <div
        style={{
          backgroundColor: 'var(--indigo-bg)',
          borderLeft: '2px solid var(--indigo-border)',
          borderRadius: 9,
          padding: '11px 14px',
          display: 'flex',
          alignItems: 'center',
          gap: 11,
        }}
      >
        <img src={iconInfo} alt="" width={18} height={18} />
        <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--indigo-text)' }}>
          Chế độ Seat-based • Tối đa {MAX_TICKETS_PER_SESSION} ghế/phiên
        </span>
      </div>

      {/* Stage curve */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 4,
          padding: '4px 0',
        }}
      >
        <img
          src={stageCurve}
          alt=""
          style={{ maxWidth: '100%', width: 430, height: 21 }}
        />
        <span
          style={{
            fontSize: 11,
            fontWeight: 700,
            lineHeight: '14px',
            color: 'var(--indigo-text)',
          }}
        >
          SÂN KHẤU CHÍNH (STAGE)
        </span>
      </div>

      {/* Legend */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: 15,
          fontSize: 12,
          fontWeight: 500,
          color: 'var(--text-secondary)',
        }}
      >
        <LegendItem bg="#29344b" border="#abb4ca" label="Ghế trống" />
        <LegendItem bg="#242736" border="#929cb4" label="Đã bán" />
        <LegendItem bg="#523b24" border="#ffcb84" label="Đang giữ chỗ" />
        <LegendItem bg="#373872" border="#c6c7ff" label="Đang thanh toán" />
        <LegendItem bg="#ec4899" border="#ff82bd" label="Đang chọn" />
      </div>

      {/* Seat Grid with horizontal scroll support for large venues */}
      <div style={{ width: '100%', overflowX: 'auto', paddingBottom: 4 }}>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 5,
            minWidth: 'max-content',
            margin: '0 auto',
          }}
        >
          {/* Column numbers */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 26 }} />
            {columns.map((col, idx) => (
              <div key={col} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div
                  style={{
                    width: 39,
                    height: 16,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 10,
                    fontWeight: 500,
                    color: 'var(--text-secondary)',
                  }}
                >
                  {String(col).padStart(2, '0')}
                </div>
                {idx === aisleAfterIndex && <div style={{ width: 14 }} />}
              </div>
            ))}
            <div style={{ width: 26 }} />
          </div>

          {/* Rows A -> Z, AA -> ZZ */}
          {rows.map((row) => (
            <div key={row} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div
                style={{
                  width: 26,
                  height: 25,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 11,
                  fontWeight: 700,
                  color: 'var(--text-secondary)',
                }}
              >
                {row}
              </div>

              {columns.map((col, idx) => {
                const seat = seatLookup.get(`${row}:${col}`);
                if (!seat) {
                  return (
                    <div
                      key={`${row}:${col}`}
                      style={{ display: 'flex', alignItems: 'center', gap: 6 }}
                    >
                      <div style={{ width: 39, height: 25 }} />
                      {idx === aisleAfterIndex && <div style={{ width: 14 }} />}
                    </div>
                  );
                }

                const isSelected = selectedSet.has(seat.id);
                const isMineHeld =
                  heldSet.has(seat.id) ||
                  (Boolean(currentUserId) &&
                    seat.reserved_by === currentUserId &&
                    seat.status === 'RESERVED');

                const visualKey: SeatStatus | 'SELECTED' = isSelected
                  ? 'SELECTED'
                  : seat.status;
                const style = SEAT_STYLES[visualKey];

                const clickable =
                  !isDisabled &&
                  !isHeldMode &&
                  seat.status === 'AVAILABLE' &&
                  (!maxReached || isSelected);

                return (
                  <div
                    key={seat.id}
                    style={{ display: 'flex', alignItems: 'center', gap: 6 }}
                  >
                    <button
                      type="button"
                      disabled={!clickable}
                      onClick={() => onToggleSeat(seat)}
                      title={`${seat.seat_number}${seat.zone_name ? ` (${seat.zone_name})` : ''} · ${formatCurrencyVnd(seat.price)}`}
                      aria-label={`Ghế ${seat.seat_number}, giá ${formatCurrencyVnd(seat.price)}`}
                      aria-pressed={isSelected}
                      style={{
                        width: 39,
                        height: 25,
                        borderRadius: 5,
                        backgroundColor: style.bg,
                        border: `1px solid ${
                          isMineHeld ? '#ffcb84' : style.border
                        }`,
                        color: style.color,
                        fontSize: 10,
                        fontWeight: style.fontWeight,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: 0,
                        opacity:
                          !clickable && seat.status === 'AVAILABLE' && !isHeldMode
                            ? 0.65
                            : 1,
                        cursor: clickable ? 'pointer' : 'not-allowed',
                      }}
                    >
                      {String(col).padStart(2, '0')}
                    </button>
                    {idx === aisleAfterIndex && <div style={{ width: 14 }} />}
                  </div>
                );
              })}

              <div
                style={{
                  width: 26,
                  height: 25,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 11,
                  fontWeight: 700,
                  color: 'var(--text-secondary)',
                }}
              >
                {row}
              </div>
            </div>
          ))}

          {unparsedSeats.length > 0 && (
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 6,
                marginTop: 8,
                justifyContent: 'center',
              }}
            >
              {unparsedSeats.map((seat) => {
                const isSelected = selectedSet.has(seat.id);
                const style = SEAT_STYLES[isSelected ? 'SELECTED' : seat.status];
                const clickable =
                  !isDisabled &&
                  !isHeldMode &&
                  seat.status === 'AVAILABLE' &&
                  (!maxReached || isSelected);
                return (
                  <button
                    key={seat.id}
                    type="button"
                    disabled={!clickable}
                    onClick={() => onToggleSeat(seat)}
                    style={{
                      minWidth: 48,
                      height: 26,
                      padding: '0 8px',
                      borderRadius: 5,
                      backgroundColor: style.bg,
                      border: `1px solid ${style.border}`,
                      color: style.color,
                      fontSize: 10,
                      fontWeight: style.fontWeight,
                    }}
                  >
                    {seat.seat_number}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <p style={{ margin: 0, fontSize: 12, color: 'var(--text-secondary)' }}>
        Hiển thị {rows.length > 0 ? `hàng ${rows[0]}–${rows[rows.length - 1]}` : 'sơ đồ ghế'}. Hỗ trợ nhãn hàng AA–ZZ khi mở rộng.
      </p>
    </div>
  );
}

function LegendItem({
  bg,
  border,
  label,
}: {
  bg: string;
  border: string;
  label: string;
}) {
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
      <span
        style={{
          width: 12,
          height: 12,
          borderRadius: 3,
          backgroundColor: bg,
          border: `1px solid ${border}`,
          display: 'inline-block',
        }}
      />
      <span>{label}</span>
    </div>
  );
}
