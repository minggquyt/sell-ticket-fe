import { useMemo } from 'react';
import { resolveSeatPreview, rowLabel } from './eventFormState';

/** Live seat-map preview for SEAT_BASED events (Frame 15). */
export function SeatMapPreview({
  totalSeats,
  rowsCount,
  seatsPerRow,
}: {
  totalSeats: string;
  rowsCount: string;
  seatsPerRow: string;
}) {
  const preview = useMemo(
    () => resolveSeatPreview(totalSeats, rowsCount, seatsPerRow),
    [totalSeats, rowsCount, seatsPerRow]
  );

  return (
    <div
      style={{
        border: '1px solid var(--border-default)',
        borderRadius: 12,
        padding: 16,
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
      }}
    >
      <p style={{ margin: 0, fontSize: 13, fontWeight: 700 }}>
        Xem trước sơ đồ ghế · {preview.rows} hàng · {preview.seatCount} ghế
      </p>
      <div
        style={{
          backgroundColor: 'var(--bg-input)',
          borderRadius: 8,
          padding: '8px 12px',
          textAlign: 'center',
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: '0.12em',
          color: 'var(--text-secondary)',
        }}
      >
        SÂN KHẤU
      </div>
      <div className="seat-preview-grid">
        {Array.from({ length: Math.min(preview.rows, 10) }).map((_, r) => (
          <div key={r} className="seat-preview-row">
            <span
              style={{
                width: 18,
                fontSize: 11,
                fontWeight: 700,
                color: 'var(--text-secondary)',
                textAlign: 'right',
              }}
            >
              {rowLabel(r)}
            </span>
            {Array.from({ length: Math.min(preview.perRow, 20) }).map((_, c) => (
              <span key={c} className="seat-preview-cell" />
            ))}
          </div>
        ))}
        {(preview.rows > 10 || preview.perRow > 20) && (
          <p style={{ margin: 0, fontSize: 12, color: 'var(--text-secondary)' }}>
            Sơ đồ lớn — đang hiển thị tối đa 10 hàng × 20 ghế mỗi hàng.
          </p>
        )}
      </div>
    </div>
  );
}
