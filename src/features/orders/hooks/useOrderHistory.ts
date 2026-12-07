import { useCallback, useEffect, useMemo, useState } from 'react';
import { orderService } from '../../../services/orderService';
import { ApiError } from '../../../types/api';
import type { OrderHistoryItem } from '../../../types/order';

export type HistoryFilterKey =
  | 'ALL'
  | 'PAYMENT_PROCESSING'
  | 'SUCCESS'
  | 'REFUND'
  | 'CLOSED';

export function useOrderHistory() {
  const [orders, setOrders] = useState<OrderHistoryItem[]>([]);
  const [filter, setFilter] = useState<HistoryFilterKey>('ALL');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadHistory = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await orderService.getMyHistory();
      const sorted = [...data].sort((a, b) => {
        const ta = Date.parse(a.createdAt || '') || 0;
        const tb = Date.parse(b.createdAt || '') || 0;
        return tb - ta;
      });
      setOrders(
        sorted.map((order) => {
          const itemTotal = (order.items || []).reduce(
            (sum, item) => sum + (Number(item.price) || 0),
            0
          );
          return {
            ...order,
            totalAmount:
              Number(order.totalAmount) > 0
                ? Number(order.totalAmount)
                : itemTotal,
          };
        })
      );
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Không thể tải lịch sử đặt vé.');
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  const filteredOrders = useMemo(() => {
    switch (filter) {
      case 'PAYMENT_PROCESSING':
        return orders.filter((o) => o.status === 'PAYMENT_PROCESSING');
      case 'SUCCESS':
        return orders.filter((o) => o.status === 'SUCCESS');
      case 'REFUND':
        return orders.filter(
          (o) => o.status === 'REFUND_PENDING' || o.status === 'REFUNDED'
        );
      case 'CLOSED':
        return orders.filter(
          (o) =>
            o.status === 'CANCELLED' ||
            o.status === 'EXPIRED' ||
            o.status === 'FAILED'
        );
      default:
        return orders;
    }
  }, [orders, filter]);

  return {
    orders,
    filteredOrders,
    filter,
    setFilter,
    isLoading,
    error,
    reload: loadHistory,
  };
}
