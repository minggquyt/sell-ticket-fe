import type { EventFormErrors, ZoneRow } from './eventFormState';
import { createEmptyZoneRow } from './eventFormState';
import { TrashIcon } from './AdminIcons';

/** ZONE_BASED dynamic zone table (Frame 16). */
export function ZoneConfigFields({
  zones,
  errors,
  disabled,
  onChange,
}: {
  zones: ZoneRow[];
  errors: EventFormErrors;
  disabled: boolean;
  onChange: (zones: ZoneRow[]) => void;
}) {
  const inputProps = { className: 'field-input', disabled } as const;
  const updateZone = (index: number, patch: Partial<ZoneRow>) =>
    onChange(zones.map((z, i) => (i === index ? { ...z, ...patch } : z)));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 13, marginTop: 16 }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '2fr 1fr 1fr 36px',
          gap: 8,
          alignItems: 'end',
          fontSize: 11,
          fontWeight: 700,
          color: 'var(--text-secondary)',
        }}
      >
        <span>Tên khu vực</span>
        <span>Số lượng vé</span>
        <span>Giá vé (VND)</span>
        <span>Xóa</span>
      </div>
      {zones.map((zone, index) => (
        <div
          key={zone.key}
          style={{
            display: 'grid',
            gridTemplateColumns: '2fr 1fr 1fr 36px',
            gap: 8,
            alignItems: 'start',
          }}
        >
          <div>
            <input
              {...inputProps}
              value={zone.zoneName}
              placeholder="REGULAR"
              aria-label={`Tên khu vực ${index + 1}`}
              onChange={(e) => updateZone(index, { zoneName: e.target.value })}
            />
            {errors[`zoneName-${index}`] && (
              <p className="field-error">{errors[`zoneName-${index}`]}</p>
            )}
          </div>
          <div>
            <input
              {...inputProps}
              type="number"
              min={1}
              value={zone.count}
              placeholder="240"
              aria-label={`Số lượng vé khu vực ${index + 1}`}
              onChange={(e) => updateZone(index, { count: e.target.value })}
            />
            {errors[`zoneCount-${index}`] && (
              <p className="field-error">{errors[`zoneCount-${index}`]}</p>
            )}
          </div>
          <div>
            <input
              {...inputProps}
              type="number"
              min={0}
              value={zone.price}
              placeholder="3000"
              aria-label={`Giá vé khu vực ${index + 1}`}
              onChange={(e) => updateZone(index, { price: e.target.value })}
            />
            {errors[`zonePrice-${index}`] && (
              <p className="field-error">{errors[`zonePrice-${index}`]}</p>
            )}
          </div>
          <button
            type="button"
            aria-label={`Xóa khu vực ${index + 1}`}
            disabled={disabled || zones.length <= 1}
            onClick={() => onChange(zones.filter((_, i) => i !== index))}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--crimson-text)',
              padding: 10,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <TrashIcon size={15} />
          </button>
        </div>
      ))}
      {errors.zones && <p className="field-error">{errors.zones}</p>}
      <div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={disabled}
          onClick={() => onChange([...zones, createEmptyZoneRow()])}
          style={{ borderColor: '#6d28d9', color: '#c4b5fd' }}
        >
          + Thêm khu vực
        </button>
      </div>
      <p
        style={{
          margin: 0,
          fontSize: 13,
          fontWeight: 700,
          color: 'var(--text-primary)',
        }}
      >
        Tổng số vé toàn sự kiện ·{' '}
        {zones.reduce((sum, z) => sum + (Number(z.count) || 0), 0)} vé
      </p>
    </div>
  );
}
