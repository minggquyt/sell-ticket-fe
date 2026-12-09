import type { EventFormErrors, EventFormState } from './eventFormState';
import { AdminField } from './AdminField';

export type SeatConfigState = Pick<
  EventFormState,
  'totalSeats' | 'rowsCount' | 'seatsPerRow' | 'seatPrice'
>;

/** SEAT_BASED ticket-config fields (Frame 15). The seat-map preview lives in SeatMapPreview. */
export function SeatConfigFields({
  state,
  errors,
  disabled,
  onChange,
}: {
  state: SeatConfigState;
  errors: EventFormErrors;
  disabled: boolean;
  onChange: (patch: Partial<SeatConfigState>) => void;
}) {
  const inputProps = { className: 'field-input', disabled } as const;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 13, marginTop: 16 }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 12,
        }}
      >
        <AdminField label="Tổng số ghế *" error={errors.totalSeats}>
          <input
            {...inputProps}
            type="number"
            min={1}
            value={state.totalSeats}
            placeholder="60"
            onChange={(e) => onChange({ totalSeats: e.target.value })}
          />
        </AdminField>
        <AdminField label="Số hàng" error={errors.rowsCount}>
          <input
            {...inputProps}
            type="number"
            min={1}
            value={state.rowsCount}
            placeholder="6"
            onChange={(e) => onChange({ rowsCount: e.target.value })}
          />
        </AdminField>
        <AdminField label="Số ghế mỗi hàng" error={errors.seatsPerRow}>
          <input
            {...inputProps}
            type="number"
            min={1}
            value={state.seatsPerRow}
            placeholder="10"
            onChange={(e) => onChange({ seatsPerRow: e.target.value })}
          />
        </AdminField>
        <AdminField label="Giá vé đồng giá (VND) *" error={errors.seatPrice}>
          <input
            {...inputProps}
            type="number"
            min={0}
            value={state.seatPrice}
            placeholder="350000"
            onChange={(e) => onChange({ seatPrice: e.target.value })}
          />
        </AdminField>
      </div>
      <p className="field-hint" style={{ margin: 0 }}>
        Nhãn hàng tự động: A–Z, sau đó AA–ZZ.
      </p>
    </div>
  );
}
