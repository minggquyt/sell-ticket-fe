import { ApiError } from '../types/api';
import type {
  CancelOrderResponse,
  OrderHistoryItem,
  OrderPaymentDetail,
  OrderSsePayload,
  OrderStatusDetail,
} from '../types/order';
import { syncServerTime } from '../utils/serverTime';
import { API_BASE_URL, getStoredToken, requestData } from './httpClient';

export interface SseSubscriptionHandlers {
  onEvent: (eventName: string, payload: OrderSsePayload) => void;
  onError?: (err: Error) => void;
  onClose?: () => void;
}

export const orderService = {
  getMyHistory(signal?: AbortSignal): Promise<OrderHistoryItem[]> {
    return requestData<OrderHistoryItem[]>('/api/orders/my-history', {
      method: 'GET',
      auth: true,
      signal,
    });
  },

  getOrderPayment(
    orderCode: number | string,
    options?: { sync?: boolean; signal?: AbortSignal }
  ): Promise<OrderPaymentDetail> {
    const query = options?.sync ? '?sync=1' : '';
    return requestData<OrderPaymentDetail>(
      `/api/orders/${encodeURIComponent(String(orderCode))}/payment${query}`,
      {
        method: 'GET',
        auth: true,
        signal: options?.signal,
      }
    );
  },

  getOrderStatus(
    orderCode: number | string,
    signal?: AbortSignal
  ): Promise<OrderStatusDetail> {
    return requestData<OrderStatusDetail>(
      `/api/orders/${encodeURIComponent(String(orderCode))}/status`,
      {
        method: 'GET',
        auth: true,
        signal,
      }
    );
  },

  cancelOrder(orderCode: number | string): Promise<CancelOrderResponse> {
    return requestData<CancelOrderResponse>(
      `/api/orders/${encodeURIComponent(String(orderCode))}/cancel`,
      {
        method: 'POST',
        auth: true,
      }
    );
  },

  /**
   * Connects to SSE stream using fetch with Authorization header because native EventSource
   * does not allow custom Authorization headers.
   */
  subscribeOrderEvents(
    orderCode: number | string,
    handlers: SseSubscriptionHandlers
  ): () => void {
    const controller = new AbortController();
    const token = getStoredToken();

    if (!token) {
      handlers.onError?.(new ApiError('Vui lòng đăng nhập.', 401, 'AUTH_REQUIRED'));
      return () => {};
    }

    const url = `${API_BASE_URL}/api/orders/${encodeURIComponent(String(orderCode))}/events`;

    (async () => {
      try {
        const res = await fetch(url, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'text/event-stream',
          },
          signal: controller.signal,
        });

        if (!res.ok) {
          throw new ApiError(`SSE HTTP ${res.status}`, res.status);
        }

        if (!res.body) {
          throw new Error('SSE stream body is empty');
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder('utf-8');
        let buffer = '';

        while (!controller.signal.aborted) {
          const { value, done } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const normalized = buffer.replace(/\r\n/g, '\n');
          const frames = normalized.split('\n\n');
          buffer = frames.pop() ?? '';

          for (const frame of frames) {
            if (!frame.trim()) continue;
            let eventName = 'message';
            const dataLines: string[] = [];

            for (const line of frame.split('\n')) {
              if (line.startsWith(':')) continue;
              if (line.startsWith('event:')) {
                eventName = line.slice(6).trim();
              } else if (line.startsWith('data:')) {
                dataLines.push(line.slice(5).trim());
              }
            }

            if (dataLines.length === 0) continue;
            const rawData = dataLines.join('\n');
            try {
              const parsed = JSON.parse(rawData) as OrderSsePayload;
              if (parsed.serverTime) {
                syncServerTime(parsed.serverTime);
              }
              handlers.onEvent(eventName, parsed);
            } catch {
              // Ignore non-JSON heartbeat payloads
            }
          }
        }

        if (!controller.signal.aborted) {
          handlers.onClose?.();
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        handlers.onError?.(err instanceof Error ? err : new Error('SSE error'));
      }
    })();

    return () => {
      controller.abort();
    };
  },
};
