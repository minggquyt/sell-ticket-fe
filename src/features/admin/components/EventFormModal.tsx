import { useCallback, useEffect, useState } from 'react';
import { eventService } from '../../../services/eventService';
import type { AdminEventRequest } from '../../../types/admin';
import type { EventItem } from '../../../types/event';
import {
  buildEventPayload,
  buildInitialFormState,
  deriveSeatConfig,
  deriveZoneRows,
  validateEventForm,
  type EventFormErrors,
  type EventFormState,
  type SeatDetailRow,
  type ZoneDetailRow,
} from './eventFormModel';
import { EventInfoFields } from './EventInfoFields';
import { SeatConfigFields } from './SeatConfigFields';
import { SeatMapPreview } from './SeatMapPreview';
import { ZoneConfigFields } from './ZoneConfigFields';

/**
 * Create / edit event form (Figma Frames 15 SEAT_BASED and 16 ZONE_BASED):
 * two equal cards — "01 / CHI TIẾT · Thông tin chung" and "02 / BÁN VÉ ·
 * Cấu hình vé" — with a seat-map preview for SEAT_BASED and a dynamic zone
 * table for ZONE_BASED. Field groups live in EventInfoFields,
 * SeatConfigFields / SeatMapPreview and ZoneConfigFields; validation and the
 * BE payload live in eventFormModel.
 *
 * Notes / guesses where Figma or the docs are silent:
 * - Category / city are plain text inputs (name or ID): the BE has no
 *   endpoint listing categories/cities, so no dropdown options can be loaded.
 * - highlights / rules are entered one per line and sent as string arrays;
 *   the BE JSON-stringifies them before storing.
 * - On edit, seat/zone config is prefilled from GET /api/events/:id/details
 *   (the event list does not return seatConfig/zoneConfigs). The config must
 *   be resent: when an event has no sold/held seats the BE deletes all seats
 *   and rebuilds them from the submitted config.
 */
export function EventFormModal({
  isOpen,
  editingEvent,
  isSaving,
  onClose,
  onSave,
}: {
  isOpen: boolean;
  editingEvent: EventItem | null;
  isSaving: boolean;
  onClose: () => void;
  onSave: (payload: AdminEventRequest, editingId?: string | null) => Promise<boolean>;
}) {
  // Fresh state on every open: the parent remounts this modal with a key
  // (per event / "new"), so the lazy initialisers below do the reset.
  const [form, setForm] = useState<EventFormState>(() =>
    buildInitialFormState(editingEvent)
  );
  const [errors, setErrors] = useState<EventFormErrors>({});
  const [isLoadingConfig, setIsLoadingConfig] = useState(() => editingEvent !== null);
  const [configError, setConfigError] = useState<string | null>(null);

  const updateForm = useCallback(
    (patch: Partial<EventFormState>) => setForm((prev) => ({ ...prev, ...patch })),
    []
  );

  // Prefill the seat/zone config when editing: the effect only starts the
  // fetch; state is updated in the async continuations below, never
  // synchronously inside the effect.
  useEffect(() => {
    if (!isOpen || !editingEvent) return;
    let active = true;
    eventService
      .getEventDetailsByType(editingEvent.id, editingEvent.event_type)
      .then((details) => {
        if (!active) return;
        if (editingEvent.event_type === 'SEAT_BASED') {
          updateForm(deriveSeatConfig(details as SeatDetailRow[]));
        } else {
          const zoneDetails = details as ZoneDetailRow[];
          if (zoneDetails.length > 0) updateForm({ zones: deriveZoneRows(zoneDetails) });
        }
      })
      .catch(() => {
        if (active) {
          setConfigError(
            'Không tải được cấu hình vé hiện tại. Vui lòng nhập lại cấu hình vé bên dưới trước khi lưu.'
          );
        }
      })
      .finally(() => {
        if (active) setIsLoadingConfig(false);
      });
    return () => {
      active = false;
    };
  }, [isOpen, editingEvent, updateForm]);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    const next = validateEventForm(form);
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    const ok = await onSave(buildEventPayload(form), editingEvent?.id ?? null);
    if (ok) onClose();
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <div className="modal-panel wide" style={{ maxHeight: '92vh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
          <span className="admin-eyebrow">
            NHIP. / SỰ KIỆN · {editingEvent ? 'CHỈNH SỬA' : 'TẠO MỚI'}
          </span>
          <h2 style={{ margin: 0, fontSize: 26, fontWeight: 700, lineHeight: '34px' }}>
            {editingEvent ? 'Chỉnh sửa sự kiện' : 'Tạo sự kiện'}
          </h2>
          <p style={{ margin: 0, fontSize: 14, color: 'var(--text-secondary)' }}>
            Điền thông tin sự kiện và cấu hình phân bổ vé theo từng loại.
          </p>
        </div>

        {configError && (
          <p style={{ margin: 0, fontSize: 13, color: 'var(--crimson-text)' }}>
            {configError}
          </p>
        )}

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: 16,
            alignItems: 'start',
          }}
        >
          <EventInfoFields
            state={form}
            errors={errors}
            disabled={isSaving}
            onChange={updateForm}
          />

          {/* Card 02 — Cấu hình vé */}
          <section className="card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 16 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--pink-300)' }}>
                02 / BÁN VÉ
              </span>
              <h3 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>Cấu hình vé</h3>
              <p style={{ margin: 0, fontSize: 12.5, color: 'var(--text-secondary)' }}>
                Chọn cách phân bổ vé cho sự kiện này.
              </p>
            </div>

            <div className="segmented" role="group" aria-label="Loại sự kiện">
              <button
                type="button"
                className={form.eventType === 'SEAT_BASED' ? 'active' : ''}
                disabled={isSaving}
                onClick={() => updateForm({ eventType: 'SEAT_BASED' })}
              >
                SEAT_BASED
              </button>
              <button
                type="button"
                className={form.eventType === 'ZONE_BASED' ? 'active' : ''}
                disabled={isSaving}
                onClick={() => updateForm({ eventType: 'ZONE_BASED' })}
              >
                ZONE_BASED
              </button>
            </div>

            {isLoadingConfig ? (
              <p style={{ margin: '16px 0 0', fontSize: 13, color: 'var(--text-secondary)' }}>
                Đang tải cấu hình vé hiện tại…
              </p>
            ) : form.eventType === 'SEAT_BASED' ? (
              <>
                <SeatConfigFields
                  state={form}
                  errors={errors}
                  disabled={isSaving}
                  onChange={updateForm}
                />
                <div style={{ marginTop: 13 }}>
                  <SeatMapPreview
                    totalSeats={form.totalSeats}
                    rowsCount={form.rowsCount}
                    seatsPerRow={form.seatsPerRow}
                  />
                </div>
              </>
            ) : (
              <ZoneConfigFields
                zones={form.zones}
                errors={errors}
                disabled={isSaving}
                onChange={(zones) => updateForm({ zones })}
              />
            )}
            {editingEvent && (
              <p className="field-hint" style={{ margin: '16px 0 0' }}>
                Lưu ý: nếu sự kiện chưa có vé đã bán hoặc đang giữ, hệ thống sẽ tạo
                lại toàn bộ ghế theo cấu hình bên trên khi lưu.
              </p>
            )}
          </section>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
            borderTop: '1px solid var(--border-default)',
            paddingTop: 16,
          }}
        >
          <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            Kiểm tra thông tin và cấu hình vé trước khi lưu.
          </span>
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={isSaving}
              onClick={onClose}
            >
              Hủy
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={isSaving || isLoadingConfig}
              onClick={() => void handleSubmit()}
            >
              {isSaving ? 'Đang lưu…' : 'Lưu sự kiện'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
