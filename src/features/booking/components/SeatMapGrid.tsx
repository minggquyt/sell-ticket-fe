import { useMemo } from 'react';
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

const SEAT_STYLES: Record<SeatStatus | 'SELECTED' | 'MY_HELD' | 'OTHER_HELD', SeatVisualStyle> = {
  AVAILABLE: {
    bg: '#16a34a',
    border: '#86efac',
    color: '#052e16',
    fontWeight: 700,
  },
  SOLD: {
    bg: '#64748b',
    border: '#94a3b8',
    color: '#f8fafc',
    fontWeight: 700,
  },
  RESERVED: {
    bg: '#f97316',
    border: '#fdba74',
    color: '#431407',
    fontWeight: 700,
  },
  PAYMENT_PROCESSING: {
    bg: '#7c3aed',
    border: '#c4b5fd',
    color: '#ffffff',
    fontWeight: 700,
  },
  SELECTED: {
    bg: '#ec4899',
    border: '#ffd1e7',
    color: '#190e1c',
    fontWeight: 700,
  },
  MY_HELD: {
    bg: '#2563eb',
    border: '#93c5fd',
    color: '#eff6ff',
    fontWeight: 700,
  },
  OTHER_HELD: {
    bg: '#ea580c',
    border: '#fdba74',
    color: '#431407',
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
        <LegendItem bg="#16a34a" border="#86efac" label="Ghế trống" />
        <LegendItem bg="#64748b" border="#94a3b8" label="Đã bán" />
        <LegendItem bg="#2563eb" border="#93c5fd" label="Ghế tôi đang giữ" />
        <LegendItem bg="#ea580c" border="#fdba74" label="Người khác đang giữ" />
        <LegendItem bg="#7c3aed" border="#c4b5fd" label="Đang thanh toán" />
        <LegendItem bg="#ec4899" border="#ffd1e7" label="Đang chọn" />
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

                const isOtherHeld =
                  seat.status === 'RESERVED' && !isMineHeld;

                const visualKey:
                  | SeatStatus
                  | 'SELECTED'
                  | 'MY_HELD'
                  | 'OTHER_HELD' = isSelected
                  ? 'SELECTED'
                  : isMineHeld
                    ? 'MY_HELD'
                    : isOtherHeld
                      ? 'OTHER_HELD'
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
        {/* Range hint removed per UI requirements. */}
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
