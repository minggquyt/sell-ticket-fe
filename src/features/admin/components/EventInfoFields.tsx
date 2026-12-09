import type { EventFormErrors, EventFormState } from './eventFormState';
import { AdminField } from './AdminField';

export type EventInfoState = Pick<
  EventFormState,
  | 'title'
  | 'description'
  | 'location'
  | 'city'
  | 'startTime'
  | 'category'
  | 'organizer'
  | 'banner'
  | 'thumbnail'
  | 'minPrice'
  | 'maxPrice'
  | 'highlights'
  | 'rules'
>;

/** Card 01 — "Thông tin chung" of the create/edit event form (Frame 15/16). */
export function EventInfoFields({
  state,
  errors,
  disabled,
  onChange,
}: {
  state: EventInfoState;
  errors: EventFormErrors;
  disabled: boolean;
  onChange: (patch: Partial<EventInfoState>) => void;
}) {
  const inputProps = { className: 'field-input', disabled } as const;
  const twoCol = {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: 12,
  } as const;

  return (
    <section className="card" style={{ padding: 20 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 16 }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--pink-300)' }}>
          01 / CHI TIẾT
        </span>
        <h3 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>Thông tin chung</h3>
        <p style={{ margin: 0, fontSize: 12.5, color: 'var(--text-secondary)' }}>
          Thông tin này sẽ xuất hiện trên trang sự kiện.
        </p>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
        <AdminField label="Tên sự kiện *" error={errors.title}>
          <input
            {...inputProps}
            value={state.title}
            placeholder="Ví dụ: Đêm Rực Rỡ"
            onChange={(e) => onChange({ title: e.target.value })}
          />
        </AdminField>
        <AdminField label="Mô tả">
          <textarea
            {...inputProps}
            value={state.description}
            rows={3}
            placeholder="Mô tả ngắn về sự kiện"
            onChange={(e) => onChange({ description: e.target.value })}
            style={{ resize: 'vertical' }}
          />
        </AdminField>
        <div style={twoCol}>
          <AdminField label="Địa điểm *" error={errors.location}>
            <input
              {...inputProps}
              value={state.location}
              placeholder="Ví dụ: Nhà hát Hòa Bình"
              onChange={(e) => onChange({ location: e.target.value })}
            />
          </AdminField>
          <AdminField label="Thành phố">
            <input
              {...inputProps}
              value={state.city}
              placeholder="Tên hoặc ID thành phố"
              onChange={(e) => onChange({ city: e.target.value })}
            />
          </AdminField>
        </div>
        <div style={twoCol}>
          <AdminField label="Thời gian bắt đầu">
            <input
              {...inputProps}
              type="datetime-local"
              value={state.startTime}
              onChange={(e) => onChange({ startTime: e.target.value })}
            />
          </AdminField>
          <AdminField label="Danh mục">
            <input
              {...inputProps}
              value={state.category}
              placeholder="Tên hoặc ID danh mục"
              onChange={(e) => onChange({ category: e.target.value })}
            />
          </AdminField>
        </div>
        <AdminField label="Đơn vị tổ chức">
          <input
            {...inputProps}
            value={state.organizer}
            placeholder="Ví dụ: Nhip Live"
            onChange={(e) => onChange({ organizer: e.target.value })}
          />
        </AdminField>
        <AdminField label="URL ảnh banner">
          <input
            {...inputProps}
            value={state.banner}
            placeholder="https://…"
            onChange={(e) => onChange({ banner: e.target.value })}
          />
        </AdminField>
        <AdminField label="URL ảnh thumbnail">
          <input
            {...inputProps}
            value={state.thumbnail}
            placeholder="Một hoặc nhiều URL, cách nhau bằng dấu phẩy"
            onChange={(e) => onChange({ thumbnail: e.target.value })}
          />
        </AdminField>
        <div style={twoCol}>
          <AdminField label="Giá thấp nhất (VND)">
            <input
              {...inputProps}
              type="number"
              min={0}
              value={state.minPrice}
              placeholder="0"
              onChange={(e) => onChange({ minPrice: e.target.value })}
            />
          </AdminField>
          <AdminField label="Giá cao nhất (VND)">
            <input
              {...inputProps}
              type="number"
              min={0}
              value={state.maxPrice}
              placeholder="0"
              onChange={(e) => onChange({ maxPrice: e.target.value })}
            />
          </AdminField>
        </div>
        <AdminField label="Điểm nổi bật (mỗi dòng một mục)">
          <textarea
            {...inputProps}
            value={state.highlights}
            rows={2}
            onChange={(e) => onChange({ highlights: e.target.value })}
            style={{ resize: 'vertical' }}
          />
        </AdminField>
        <AdminField label="Quy định (mỗi dòng một mục)">
          <textarea
            {...inputProps}
            value={state.rules}
            rows={2}
            onChange={(e) => onChange({ rules: e.target.value })}
            style={{ resize: 'vertical' }}
          />
        </AdminField>
      </div>
    </section>
  );
}
