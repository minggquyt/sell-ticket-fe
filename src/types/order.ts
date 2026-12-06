import type { BankInfo } from './auth';
import type { PaymentInfo, PaymentPhase } from './booking';
import type { EventType } from './event';

export type OrderStatus =
  | 'PAYMENT_PROCESSING'
  | 'SUCCESS'
  | 'FAILED'
  | 'CANCELLED'
  | 'EXPIRED'
  | 'REFUND_PENDING'
  | 'REFUNDED';

export interface OrderTicketItem {
  seatId: string;
  seatNumber: string;
  zoneName: string | null;
  price: number;
}

export interface RefundSnapshot {
  bankBin?: string;
  bankShortName?: string;
  bankAccountNo?: string;
  bankAccountName?: string;
  note?: string;
  refundedAt?: string;
}

export interface OrderHistoryItem {
  orderCode: number;
  totalAmount: number;
  status: OrderStatus;
  phase: PaymentPhase;
  expiresAt: string | null;
  confirmUntil: string | null;
  checkoutUrl: string | null;
  createdAt: string;
  eventId: string;
  eventTitle: string;
  eventType: EventType;
  eventStartTime: string | null;
  location: string | null;
  items: OrderTicketItem[];
  refundBank: BankInfo | null;
  refundBankError: string | null;
  refundSnapshot: RefundSnapshot | null;
}

export interface OrderPaymentDetail extends OrderHistoryItem {
  paymentInfo: PaymentInfo | null;
  serverTime: string;
}

export interface OrderStatusDetail extends OrderHistoryItem {
  serverTime: string;
}

export interface OrderSsePayload {
  type: 'INIT' | 'STATUS_CHANGED';
  orderCode: number;
  status: OrderStatus;
  phase: PaymentPhase;
  serverTime: string;
  order?: OrderHistoryItem;
}

export interface CancelOrderResponse {
  orderCode: number;
  status: 'CANCELLED';
  releasedSeats: Array<{ id: string; seat_number: string }>;
}
