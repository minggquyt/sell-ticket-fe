import type { EventItem, EventType } from '../../../types/event';

export interface ZoneRow {
  key: string;
  zoneName: string;
  count: string;
  price: string;
}

export type EventFormErrors = {
  [key: string]: string | undefined;
};

/** All form fields of the create/edit event form, as plain strings. */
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
