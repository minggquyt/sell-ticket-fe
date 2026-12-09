import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ErrorState, LoadingState } from '../../../components/StateViews';
import { eventService } from '../../../services/eventService';
import type { EventItem } from '../../../types/event';
import { useAdminEvents } from '../hooks/useAdminEvents';
import { AdminPageHeader } from '../components/AdminPageHeader';
import {
  buildInitialFormState,
  isEventFormDirty,
  type EventFormErrors,
  type EventFormState,
} from '../components/eventFormState';
import { validateEventForm } from '../components/eventFormValidation';
import {
  buildEventPayload,
  deriveSeatConfig,
  deriveZoneRows,
  type SeatDetailRow,
  type ZoneDetailRow,
} from '../components/eventFormPayload';
import { EventInfoFields } from '../components/EventInfoFields';
import { SeatConfigFields } from '../components/SeatConfigFields';
import { SeatMapPreview } from '../components/SeatMapPreview';
import { ZoneConfigFields } from '../components/ZoneConfigFields';
import { EventFormSaveBar } from '../components/EventFormSaveBar';

const CONFIG_ERROR =
  'Không tải được cấu hình vé hiện tại. Vui lòng nhập lại cấu hình vé bên dưới trước khi lưu.';

/**
 * Create / edit event as a full page (Figma Frames 15 SEAT_BASED and 16
 * ZONE_BASED) — NOT a modal. Two equal cards, "01 / CHI TIẾT · Thông tin
 * chung" and "02 / BÁN VÉ · Cấu hình vé", with a seat-map preview for
 * SEAT_BASED and a dynamic zone table for ZONE_BASED. The save bar is
 * fixed to the very bottom of the viewport (position: fixed, beside the
 * 248px sidebar) and only appears — sliding up with a fade — once the
 * form differs from its baseline (dirty). While it is shown the page
 * reserves bottom padding equal to the bar, so it never covers a field.
 *
 * Notes / guesses where Figma or the docs are silent (same as the old modal):
 * - Category / city are plain text inputs (name or ID): the BE has no
 *   endpoint listing categories/cities, so no dropdown options can be loaded.
 * - highlights / rules are entered one per line and sent as string arrays;
 *   the BE JSON-stringifies them before storing.
 * - On edit, the event is loaded from GET /api/events and its seat/zone
 *   config is prefilled from GET /api/events/:id/details (the event list
 *   does not return seatConfig/zoneConfigs). The config must be resent:
 *   when an event has no sold/held seats the BE deletes all seats and
 *   rebuilds them from the submitted config.
 */
export function AdminEventFormPage() {
  const { eventId } = useParams<{ eventId?: string }>();
  const isEdit = eventId !== undefined;
  const navigate = useNavigate();
  const { saveEvent, isSaving } = useAdminEvents();

  // Fresh state for create; replaced with the loaded event's values on edit.
  const [form, setForm] = useState<EventFormState>(() => buildInitialFormState(null));
  // Baseline the dirty check compares against: create defaults at once,
  // or the loaded event + its seat/zone config once both have arrived.
  // Null while an edit is still loading, so the bar stays hidden until
  // the real values are in (no flash of a "dirty" bar from prefill).
  const [initialForm, setInitialForm] = useState<EventFormState | null>(() =>
    isEdit ? null : buildInitialFormState(null),
  );
  const [errors, setErrors] = useState<EventFormErrors>({});
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [isLoadingEvent, setIsLoadingEvent] = useState(isEdit);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isLoadingConfig, setIsLoadingConfig] = useState(isEdit);
  const [configError, setConfigError] = useState<string | null>(null);
  // Failed-save state for the bottom bar: red + shake on a failed submit,
  // cleared as soon as the user edits anything again.
  const [saveFailed, setSaveFailed] = useState(false);
  const [shaking, setShaking] = useState(false);

  const updateForm = useCallback(
    (patch: Partial<EventFormState>) => {
      setSaveFailed(false);
      setForm((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  // Edit mode: load the event, then prefill its seat/zone config. The
  // effects only start the fetches; state is updated in the async
  // continuations below, never synchronously inside the effect.
  useEffect(() => {
    if (!isEdit || !eventId) return;
    let active = true;

    eventService
      .getEvents()
      .then((events) => {
        if (!active) return null;
        const found = events.find((event) => event.id === eventId) ?? null;
        if (!found) {
          setLoadError('Không tìm thấy sự kiện này. Có thể sự kiện đã bị xóa.');
          return null;
        }
        setEditingEvent(found);
        setForm(buildInitialFormState(found));
        return found;
      })
      .then((found) => {
        if (!active || !found) return;
        return eventService
          .getEventDetailsByType(found.id, found.event_type)
          .then((details) => {
            if (!active) return;
            // Prefill and baseline are derived from the same values, so
            // the form is not dirty just because the config loaded.
            const derived =
              found.event_type === 'SEAT_BASED'
                ? deriveSeatConfig(details as SeatDetailRow[])
                : (details as ZoneDetailRow[]).length > 0
                  ? { zones: deriveZoneRows(details as ZoneDetailRow[]) }
                  : {};
            updateForm(derived);
            setInitialForm({ ...buildInitialFormState(found), ...derived });
          })
          .catch(() => {
            if (!active) return;
            setConfigError(CONFIG_ERROR);
            // Config could not load: baseline is the event fields only,
            // so the bar stays hidden until the user types a config.
            setInitialForm(buildInitialFormState(found));
          })
          .finally(() => {
            if (active) setIsLoadingConfig(false);
          });
      })
      .catch(() => {
        if (active) {
          setLoadError('Không thể tải thông tin sự kiện. Vui lòng thử lại.');
        }
      })
      .finally(() => {
        if (active) setIsLoadingEvent(false);
      });
    return () => {
      active = false;
    };
  }, [isEdit, eventId, updateForm]);

  const handleSubmit = async () => {
    const next = validateEventForm(form);
    setErrors(next);
    if (Object.keys(next).length > 0) {
      // Invalid / missing fields: the save bar turns red and shakes so
      // the failure is impossible to miss (see .admin-form-footer-bar).
      setSaveFailed(true);
      setShaking(true);
      return;
    }
    setSaveFailed(false);
    const ok = await saveEvent(buildEventPayload(form), editingEvent?.id ?? null);
    if (ok) navigate('/admin/events', { replace: true });
  };

  const goBack = () => navigate('/admin/events');

  // The save bar only shows once the user has changed something.
  const isDirty = initialForm !== null && isEventFormDirty(form, initialForm);

  return (
    <div className={`admin-event-form-page${isDirty ? ' has-save-bar' : ''}`}>
      <AdminPageHeader
        eyebrow="NHIP. / SỰ KIỆN"
        title={isEdit ? 'Sửa sự kiện' : 'Tạo sự kiện'}
        subtitle="Điền thông tin sự kiện và cấu hình phân bổ vé theo từng loại."
      />

      {isLoadingEvent ? (
        <LoadingState label="Đang tải thông tin sự kiện..." />
      ) : loadError ? (
        <ErrorState
          title="Không thể mở trang sự kiện"
          message={loadError}
          onRetry={() => navigate(0)}
        />
      ) : (
        <>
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
              <div
                style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 16 }}
              >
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

          <EventFormSaveBar
            visible={isDirty}
            saveFailed={saveFailed}
            shaking={shaking}
            isSaving={isSaving}
            isLoadingConfig={isLoadingConfig}
            onShakeEnd={() => setShaking(false)}
            onCancel={goBack}
            onSave={() => void handleSubmit()}
          />
        </>
      )}
    </div>
  );
}
