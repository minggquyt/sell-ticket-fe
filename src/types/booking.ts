import type { EventType } from './event';

export type ActiveSessionStep = 'RESERVED' | 'PAYMENT_PROCESSING';

export type PaymentPhase = 'WAITING' | 'CONFIRMING' | 'FINAL';

export interface SessionSeat {
  id: string;
  seat_number: string;
  zone_name: string | null;
  price: number;
}

export interface ActiveSession {
  step: ActiveSessionStep;
  eventId: string;
  eventTitle: string;
  eventType: EventType;
  orderCode: number | null;
  checkoutUrl: string | null;
  totalAmount: number;
  reservedUntil: string | null;
  expiresAt: string | null;
  confirmUntil: string | null;
  phase: PaymentPhase | null;
  serverTime: string;
  seats: SessionSeat[];
}

export interface ReserveSeatsRequest {
  seatIds: string[];
}

export interface ReserveFullyData {
  code: 'FULLY_RESERVED' | 'PARTIAL_RESERVED_SUCCESS';
  seatIds: string[];
  reserved_until: string;
  serverTime: string;
  seats: SessionSeat[];
}

export interface ReservePartialData {
  code: 'PARTIAL_AVAILABILITY';
  unavailableSeats: SessionSeat[] | string[];
  availableSeats: SessionSeat[];
  availableSeatIds: string[];
}

export interface ConfirmPartialHoldRequest {
  confirmSeatIds: string[];
}

export interface ZoneQuantitySelection {
  zoneName: string;
  quantity: number;
}

export interface ReserveZoneRequest {
  eventId: string;
  zones: ZoneQuantitySelection[];
}

export interface ReserveZoneResponse {
  seats: SessionSeat[];
  seatIds: string[];
  reserved_until: string;
  serverTime: string;
  totalTickets: number;
}

export interface StartCheckoutRequest {
  seatIds: string[];
  returnUrl?: string;
  cancelUrl?: string;
}

export interface PaymentInfo {
  paymentLinkId: string;
  bin: string;
  accountNumber: string;
  accountName: string;
  amount: number;
  description: string;
  qrCode: string;
  currency: string;
}

export interface StartCheckoutResponse {
  orderCode: number;
  totalAmount: number;
  expiresAt: string;
  confirmUntil: string;
  paymentTimeout: string;
  expiredAt: number;
  serverTime: string;
  paymentInfo: PaymentInfo;
}

export interface ReleaseSeatsRequest {
  seatIds?: string[];
  orderCode?: number | string;
}

export interface ReleasedSeat {
  id: string;
  seat_number: string;
  current_order_code: number | null;
}
