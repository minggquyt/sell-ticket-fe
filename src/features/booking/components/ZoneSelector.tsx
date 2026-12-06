import iconInfo from '../../../assets/figma/icon-info.svg';
import type { SessionSeat } from '../../../types/booking';
import type { ZoneItem } from '../../../types/event';
import { formatCurrencyVnd } from '../../../utils/format';
import { MAX_TICKETS_PER_SESSION } from '../../../utils/statusMaps';

export function ZoneSelector({
  zones,
  zoneQuantities,
  totalSelected,
  heldSeats,
  isHeldMode,
  isDisabled,
  onAdjustQuantity,
}: {
  zones: ZoneItem[];
  zoneQuantities: Record<string, number>;
  totalSelected: number;
  heldSeats: SessionSeat[];
  isHeldMode: boolean;
  isDisabled: boolean;
  onAdjustQuantity: (zoneName: string, delta: number, availableCount: number) => void;
}) {
  const heldCountByZone = heldSeats.reduce<Record<string, number>>((acc, seat) => {
    const key = seat.zone_name || 'Tiêu chuẩn';
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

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
          Hạng vé đang mở bán
        </h3>
        <span
          className="badge"
          style={{ backgroundColor: '#27294d', color: '#c6c7ff' }}
        >
          PHÂN BỔ TỰ ĐỘNG
        </span>
      </div>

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
          Chế độ Zone-based • Tối đa {MAX_TICKETS_PER_SESSION} vé/phiên
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {zones.map((zone, idx) => {
          const qty = zoneQuantities[zone.zone_name] || 0;
          const heldQty = heldCountByZone[zone.zone_name] || 0;
          const isVip =
            zone.zone_name.toUpperCase().includes('VIP') || idx % 2 === 1;
          const canIncrement =
            !isDisabled &&
            !isHeldMode &&
            totalSelected < MAX_TICKETS_PER_SESSION &&
            qty < zone.available_count;
          const canDecrement = !isDisabled && !isHeldMode && qty > 0;

          return (
            <div
              key={zone.zone_name}
              style={{
                backgroundColor: '#101523',
                border: '1px solid var(--border-default)',
                borderRadius: 11,
                padding: '14px 16px',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  <span
                    style={{
                      fontSize: 19,
                      fontWeight: 700,
                      lineHeight: '25px',
                      color: isVip ? 'var(--pink-300)' : 'var(--indigo-text)',
                    }}
                  >
                    {zone.zone_name}
                  </span>
                  <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>
                    {formatCurrencyVnd(zone.price)} / vé
                  </span>
                </div>

                {isHeldMode ? (
                  heldQty > 0 ? (
                    <span
                      className="badge"
                      style={{ backgroundColor: '#453321', color: '#ffcb84' }}
                    >
                      {heldQty} VÉ ĐÃ GIỮ
                    </span>
                  ) : (
                    <span
                      className="badge"
                      style={{ backgroundColor: '#171e30', color: 'var(--text-secondary)' }}
                    >
                      0 VÉ
                    </span>
                  )
                ) : (
                  <div
                    style={{
                      backgroundColor: '#0b0e17',
                      border: '1px solid var(--border-default)',
                      borderRadius: 8,
                      padding: 3,
                      display: 'inline-flex',
                      alignItems: 'center',
                    }}
                  >
                    <button
                      type="button"
                      aria-label={`Giảm số lượng ${zone.zone_name}`}
                      disabled={!canDecrement}
                      onClick={() =>
                        onAdjustQuantity(zone.zone_name, -1, zone.available_count)
                      }
                      style={{
                        width: 36,
                        height: 35,
                        borderRadius: 6,
                        border: 'none',
                        backgroundColor: canDecrement ? '#262d46' : 'transparent',
                        color: canDecrement ? 'var(--text-primary)' : 'var(--text-dim)',
                        fontSize: 18,
                        fontWeight: 700,
                      }}
                    >
                      −
                    </button>
                    <span
                      style={{
                        width: 36,
                        height: 35,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 18,
                        fontWeight: 700,
                        color: 'var(--text-primary)',
                      }}
                    >
                      {qty}
                    </span>
                    <button
                      type="button"
                      aria-label={`Tăng số lượng ${zone.zone_name}`}
                      disabled={!canIncrement}
                      onClick={() =>
                        onAdjustQuantity(zone.zone_name, 1, zone.available_count)
                      }
                      style={{
                        width: 36,
                        height: 35,
                        borderRadius: 6,
                        border: 'none',
                        backgroundColor: canIncrement ? '#262d46' : 'transparent',
                        color: canIncrement ? 'var(--text-primary)' : 'var(--text-dim)',
                        fontSize: 18,
                        fontWeight: 700,
                      }}
                    >
                      +
                    </button>
                  </div>
                )}
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  flexWrap: 'wrap',
                }}
              >
                <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)' }}>
                  Sức chứa: {zone.total_count} &nbsp;·&nbsp; Còn {zone.available_count} vé
                </span>
                <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--indigo-text)' }}>
                  Tự động phân bổ ghế
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {!isHeldMode && totalSelected >= MAX_TICKETS_PER_SESSION && (
        <p style={{ margin: 0, fontSize: 12, color: 'var(--text-secondary)' }}>
          Bạn đã chọn {totalSelected}/{MAX_TICKETS_PER_SESSION} vé. Giảm số lượng ở một hạng để chọn thêm ở hạng khác.
        </p>
      )}
    </div>
  );
}
