export type EventType = 'SEAT_BASED' | 'ZONE_BASED';

export interface EventItem {
  id: string;
  title: string;
  description?: string | null;
  location: string;
  start_time: string;
  event_type: EventType;
  created_at?: string;
  thumbnails?: string[] | null;
  category?: string | null;
  city?: string | null;
  time?: string | null;
  min_price?: number | null;
  max_price?: number | null;
  image?: string | null;
  banner?: string | null;
  organizer?: string | null;
  highlights?: unknown;
  rules?: unknown;
}

export type SeatStatus =
  | 'AVAILABLE'
  | 'RESERVED'
  | 'PAYMENT_PROCESSING'
  | 'SOLD';

export interface SeatItem {
  id: string;
  event_id: string;
  seat_number: string;
  zone_name: string | null;
  price: number;
  status: SeatStatus;
  reserved_by: string | null;
  reserved_until: string | null;
  current_order_code: number | null;
}

export interface ZoneItem {
  zone_name: string;
  price: number;
  available_count: number;
  total_count: number;
}

export interface EventFilterState {
  search: string;
  city: string;
  category: string;
  eventType: '' | EventType;
}
