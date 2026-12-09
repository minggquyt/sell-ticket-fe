import type { EventType } from './event';
import type { OrderHistoryItem, OrderStatus, RefundSnapshot } from './order';

/** Admin ticket status values returned by GET /api/admin/tickets (api-schema §5.1). */
export type AdminTicketStatus =
  | 'paid'
  | 'cancelled'
  | 'refund_pending'
  | 'refunded'
  | 'processing';

export interface AdminTicket {
  id: string;
  orderCode: number;
  ticketCode: string;
  eventId: string;
  eventTitle: string;
  customerName: string;
  customerEmail: string;
  seatNumber: string;
  ticketType: string;
  purchaseDate: string;
  price: number;
  status: AdminTicketStatus;
  orderStatus: OrderStatus;
}

/** Refund list item: OrderHistoryItem plus customer info (api-schema §5.2). */
export interface AdminRefundItem extends OrderHistoryItem {
  customerName?: string | null;
  customerEmail?: string | null;
}

export interface SeatConfigInput {
  totalSeats: number;
  price: number;
  rowsCount?: number;
  seatsPerRow?: number;
}

export interface ZoneConfigInput {
  zoneName: string;
  count: number;
  price: number;
}

/** Create/update event body (api-schema §5.5/§5.6). */
export interface AdminEventRequest {
  title: string;
  description?: string;
  location: string;
  start_time?: string;
  event_type: EventType;
  category?: string;
  city?: string;
  time?: string;
  min_price?: number;
  max_price?: number;
  image?: string;
  banner?: string;
  organizer?: string;
  highlights?: unknown;
  rules?: unknown;
  thumbnails?: string[];
  seatConfig?: SeatConfigInput;
  zoneConfigs?: ZoneConfigInput[];
}

export interface ConfirmRefundRequest {
  bankBin: string;
  bankAccountNo: string;
  bankAccountName: string;
  note?: string;
}

export interface ConfirmRefundResponse {
  orderCode: number;
  status: 'REFUNDED';
  refundSnapshot: RefundSnapshot | null;
}

export interface RefundBankErrorRequest {
  reason: string;
}

export interface RefundBankErrorResponse {
  orderCode: number;
  refundBankError: string;
}
