import type { AdminEventRequest, ZoneConfigInput } from '../../../types/admin';
import { parseSeatLabel } from '../../../utils/format';
import type { EventFormState, ZoneRow } from './eventFormState';

function linesToArray(value: string): string[] | undefined {
  const items = value
    .split(/\r?\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);
  return items.length > 0 ? items : undefined;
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
