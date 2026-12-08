import type {
  AdminEventRequest,
  AdminRefundItem,
  AdminTicket,
  ConfirmRefundRequest,
  ConfirmRefundResponse,
  RefundBankErrorRequest,
  RefundBankErrorResponse,
} from '../types/admin';
import type { EventItem } from '../types/event';
import { requestData } from './httpClient';

/**
 * Admin API (docs/api-schema.md §5). All endpoints require an ADMIN token;
 * 401/403 handling lives in httpClient + useAuth and is reused here, not duplicated.
 */
export const adminService = {
  getTickets(signal?: AbortSignal): Promise<AdminTicket[]> {
    return requestData<AdminTicket[]>('/api/admin/tickets', {
      method: 'GET',
      auth: true,
      signal,
    });
  },

  getRefunds(signal?: AbortSignal): Promise<AdminRefundItem[]> {
    return requestData<AdminRefundItem[]>('/api/admin/refunds', {
      method: 'GET',
      auth: true,
      signal,
    });
  },

  confirmRefund(
    orderCode: number | string,
    payload: ConfirmRefundRequest
  ): Promise<ConfirmRefundResponse> {
    return requestData<ConfirmRefundResponse>(
      `/api/admin/orders/${encodeURIComponent(String(orderCode))}/confirm-refund`,
      { method: 'POST', body: payload, auth: true }
    );
  },

  reportRefundBankError(
    orderCode: number | string,
    payload: RefundBankErrorRequest
  ): Promise<RefundBankErrorResponse> {
    return requestData<RefundBankErrorResponse>(
      `/api/admin/orders/${encodeURIComponent(String(orderCode))}/refund-bank-error`,
      { method: 'POST', body: payload, auth: true }
    );
  },

  createEvent(payload: AdminEventRequest): Promise<EventItem> {
    return requestData<EventItem>('/api/admin/events', {
      method: 'POST',
      body: payload,
      auth: true,
    });
  },

  updateEvent(eventId: string, payload: AdminEventRequest): Promise<EventItem> {
    return requestData<EventItem>(
      `/api/admin/events/${encodeURIComponent(eventId)}`,
      { method: 'PUT', body: payload, auth: true }
    );
  },

  deleteEvent(eventId: string): Promise<null> {
    return requestData<null>(`/api/admin/events/${encodeURIComponent(eventId)}`, {
      method: 'DELETE',
      auth: true,
    });
  },
};
