import type { AdminEventRequest, ZoneConfigInput } from '../../../types/admin';
import type { EventItem, EventType } from '../../../types/event';
import { parseSeatLabel } from '../../../utils/format';

export interface ZoneRow {
  key: string;
  zoneName: string;
  count: string;
  price: string;
}

export type EventFormErrors = {
  [key: string]: string | undefined;
};

/** All form fields of the create/edit event modal, as plain strings. */
export interface EventFormState {
  eventType: EventType;
  title: string;
  description: string;
  location: string;
  city: string;
  startTime: string;
  category: string;
  organizer: string;
  banner: string;
  thumbnail: string;
  highlights: string;
  rules: string;
  minPrice: string;
  maxPrice: string;
  totalSeats: string;
  rowsCount: string;
  seatsPerRow: string;
  seatPrice: string;
  zones: ZoneRow[];
}

export function createEmptyZoneRow(): ZoneRow {
  return {
    key: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    zoneName: '',
    count: '',
    price: '',
  };
}

function toLocalInputValue(iso?: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function linesToArray(value: string): string[] | undefined {
  const items = value
    .split(/\r?\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);
  return items.length > 0 ? items : undefined;
}

function unknownToLines(value: unknown): string {
  if (Array.isArray(value)) return value.map((item) => String(item)).join('\n');
  if (typeof value === 'string') return value;
  if (value === null || value === undefined) return '';
  return String(value);
}

/** Initial form values for create (null) or for editing an event. */
export function buildInitialFormState(editingEvent: EventItem | null): EventFormState {
  return {
    eventType: editingEvent?.event_type ?? 'SEAT_BASED',
    title: editingEvent?.title ?? '',
    description:
      typeof editingEvent?.description === 'string' ? editingEvent.description : '',
    location: editingEvent?.location ?? '',
    city: editingEvent?.city ?? '',
    startTime: toLocalInputValue(editingEvent?.start_time),
    category: editingEvent?.category ?? '',
    organizer: editingEvent?.organizer ?? '',
    banner: editingEvent?.banner ?? '',
    thumbnail: (editingEvent?.thumbnails ?? []).join(', '),
    highlights: unknownToLines(editingEvent?.highlights),
    rules: unknownToLines(editingEvent?.rules),
    minPrice:
      editingEvent?.min_price !== null && editingEvent?.min_price !== undefined
        ? String(editingEvent.min_price)
        : '',
    maxPrice:
      editingEvent?.max_price !== null && editingEvent?.max_price !== undefined
        ? String(editingEvent.max_price)
        : '',
    totalSeats: '',
    rowsCount: '',
    seatsPerRow: '',
    seatPrice: '',
    zones: [createEmptyZoneRow()],
  };
}

/**
 * True when the form differs from its baseline (create defaults, or the
 * loaded event + its seat/zone config on edit). Zone rows are compared by
 * value only — their `key` is random per row, so it must not count as a
 * change. Used to show the fixed save bar only after the user edits
 * something.
 */
export function isEventFormDirty(
  current: EventFormState,
  initial: EventFormState,
): boolean {
  const textFields: Array<keyof Omit<EventFormState, 'zones'>> = [
    'eventType',
    'title',
    'description',
    'location',
    'city',
    'startTime',
    'category',
    'organizer',
    'banner',
    'thumbnail',
    'highlights',
    'rules',
    'minPrice',
    'maxPrice',
    'totalSeats',
    'rowsCount',
    'seatsPerRow',
    'seatPrice',
  ];
  if (textFields.some((field) => current[field] !== initial[field])) return true;
  if (current.zones.length !== initial.zones.length) return true;
  return current.zones.some(
    (zone, index) =>
      zone.zoneName !== initial.zones[index]?.zoneName ||
      zone.count !== initial.zones[index]?.count ||
      zone.price !== initial.zones[index]?.price,
  );
}

/** Row label: A–Z, then AA–ZZ (matches the Figma note on Frame 15). */
export function rowLabel(index: number): string {
  let label = '';
  let n = index;
  do {
    label = String.fromCharCode(65 + (n % 26)) + label;
    n = Math.floor(n / 26) - 1;
  } while (n >= 0);
  return label;
}

export interface SeatPreview {
  rows: number;
  perRow: number;
  seatCount: number;
}

/** Resolves the seat-map preview grid from the SEAT_BASED fields. */
export function resolveSeatPreview(
  totalSeats: string,
  rowsCount: string,
  seatsPerRow: string
): SeatPreview {
  const total = Number(totalSeats);
  const rows = Number(rowsCount);
  const perRow = Number(seatsPerRow);
  const resolvedRows = Number.isInteger(rows) && rows > 0 ? rows : 1;
  const resolvedPerRow =
    Number.isInteger(perRow) && perRow > 0
      ? perRow
      : Number.isInteger(total) && total > 0
        ? Math.ceil(total / resolvedRows)
        : 10;
  return { rows: resolvedRows, perRow: resolvedPerRow, seatCount: resolvedRows * resolvedPerRow };
}

/** Validates the form; returns a map of field key → message (empty = valid). */
export function validateEventForm(state: EventFormState): EventFormErrors {
  const next: EventFormErrors = {};
  if (!state.title.trim()) next.title = 'Tên sự kiện là bắt buộc.';
  if (!state.location.trim()) next.location = 'Địa điểm là bắt buộc.';
  if (state.eventType === 'SEAT_BASED') {
    const total = Number(state.totalSeats);
    if (!state.totalSeats.trim() || !Number.isInteger(total) || total <= 0) {
      next.totalSeats = 'Tổng số ghế phải là số nguyên lớn hơn 0.';
    }
    const price = Number(state.seatPrice);
    if (state.seatPrice.trim() === '' || Number.isNaN(price) || price < 0) {
      next.seatPrice = 'Giá vé phải là số lớn hơn hoặc bằng 0.';
    }
    if (state.rowsCount.trim() !== '') {
      const r = Number(state.rowsCount);
      if (!Number.isInteger(r) || r <= 0 || r > 26 * 27) {
        next.rowsCount = 'Số hàng phải là số nguyên lớn hơn 0.';
      }
    }
    if (state.seatsPerRow.trim() !== '') {
      const s = Number(state.seatsPerRow);
      if (!Number.isInteger(s) || s <= 0) {
        next.seatsPerRow = 'Số ghế mỗi hàng phải là số nguyên lớn hơn 0.';
      }
    }
  } else {
    if (state.zones.length === 0) {
      next.zones = 'ZONE_BASED cần ít nhất một khu vực.';
    }
    state.zones.forEach((zone, index) => {
      if (!zone.zoneName.trim()) {
        next[`zoneName-${index}`] = 'Tên khu vực là bắt buộc.';
      }
      const count = Number(zone.count);
      if (!zone.count.trim() || !Number.isInteger(count) || count <= 0) {
        next[`zoneCount-${index}`] = 'Số lượng vé phải là số nguyên lớn hơn 0.';
      }
      const price = Number(zone.price);
      if (zone.price.trim() === '' || Number.isNaN(price) || price < 0) {
        next[`zonePrice-${index}`] = 'Giá vé phải là số lớn hơn hoặc bằng 0.';
      }
    });
  }
  return next;
}

/** Builds the BE payload (§5.5) from the validated form state. */
export function buildEventPayload(state: EventFormState): AdminEventRequest {
  const zoneConfigs: ZoneConfigInput[] | undefined =
    state.eventType === 'ZONE_BASED'
      ? state.zones.map((zone) => ({
          zoneName: zone.zoneName.trim(),
          count: Number(zone.count),
          price: Number(zone.price),
        }))
      : undefined;
  return {
    title: state.title.trim(),
    description: state.description.trim() || undefined,
    location: state.location.trim(),
    start_time: state.startTime ? new Date(state.startTime).toISOString() : undefined,
    event_type: state.eventType,
    category: state.category.trim() || undefined,
    city: state.city.trim() || undefined,
    min_price: state.minPrice.trim() !== '' ? Number(state.minPrice) : undefined,
    max_price: state.maxPrice.trim() !== '' ? Number(state.maxPrice) : undefined,
    image: state.banner.trim() || undefined,
    banner: state.banner.trim() || undefined,
    organizer: state.organizer.trim() || undefined,
    highlights: linesToArray(state.highlights),
    rules: linesToArray(state.rules),
    thumbnails: linesToArray(state.thumbnail),
    seatConfig:
      state.eventType === 'SEAT_BASED'
        ? {
            totalSeats: Number(state.totalSeats),
            price: Number(state.seatPrice),
            rowsCount: state.rowsCount.trim() !== '' ? Number(state.rowsCount) : undefined,
            seatsPerRow:
              state.seatsPerRow.trim() !== '' ? Number(state.seatsPerRow) : undefined,
          }
        : undefined,
    zoneConfigs,
  };
}

export interface SeatDetailRow {
  seat_number: string;
  price: number;
}

export interface ZoneDetailRow {
  zone_name: string;
  price: number;
  total_count: number;
}

/**
 * Derives the SEAT_BASED config fields from GET /api/events/:id/details seat
 * rows (edit prefill). Empty when the event has no seats yet.
 */
export function deriveSeatConfig(seats: SeatDetailRow[]): Partial<EventFormState> {
  if (seats.length === 0) return {};
  const rows = new Set<string>();
  const perRow = new Map<string, number>();
  for (const seat of seats) {
    const parsed = parseSeatLabel(seat.seat_number);
    if (!parsed) continue;
    rows.add(parsed.row);
    perRow.set(parsed.row, (perRow.get(parsed.row) ?? 0) + 1);
  }
  return {
    totalSeats: String(seats.length),
    rowsCount: rows.size > 0 ? String(rows.size) : '',
    seatsPerRow: perRow.size > 0 ? String(Math.max(...perRow.values())) : '',
    seatPrice: String(seats[0]?.price ?? ''),
  };
}

/**
 * Derives the ZONE_BASED zone rows from GET /api/events/:id/details zone rows
 * (edit prefill). Empty when the event has no zones yet.
 */
export function deriveZoneRows(zoneDetails: ZoneDetailRow[]): ZoneRow[] {
  return zoneDetails.map((z) => ({
    key: `${z.zone_name}-${Math.random().toString(36).slice(2, 7)}`,
    zoneName: z.zone_name,
    count: String(z.total_count),
    price: String(z.price),
  }));
}
