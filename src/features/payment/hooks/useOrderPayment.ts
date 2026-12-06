import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';
import { orderService } from '../../../services/orderService';
import { ApiError } from '../../../types/api';
import type { StartCheckoutResponse } from '../../../types/booking';
import type { OrderPaymentDetail, OrderStatus } from '../../../types/order';
import { syncServerTime } from '../../../utils/serverTime';

const TERMINAL_STATUSES = new Set<OrderStatus>([
  'SUCCESS',
  'FAILED',
  'CANCELLED',
  'EXPIRED',
  'REFUND_PENDING',
  'REFUNDED',
]);

export function useOrderPayment(orderCode: string | undefined) {
  const location = useLocation();
  const { refreshActiveSession } = useAuth();
  const { showToast } = useToast();

  const routeState = location.state as {
    initialCheckout?: StartCheckoutResponse;
    eventTitle?: string;
  } | null;

  const [order, setOrder] = useState<OrderPaymentDetail | null>(() => {
    if (!routeState?.initialCheckout || !orderCode) return null;
    const c = routeState.initialCheckout;
    if (String(c.orderCode) !== String(orderCode)) return null;
    return {
      orderCode: c.orderCode,
      totalAmount: c.totalAmount,
      status: 'PAYMENT_PROCESSING',
      phase: 'WAITING',
      expiresAt: c.expiresAt,
      confirmUntil: c.confirmUntil,
      checkoutUrl: null,
      createdAt: c.serverTime,
      eventId: '',
      eventTitle: routeState.eventTitle || 'Đơn hàng đặt vé',
      eventType: 'SEAT_BASED',
      eventStartTime: null,
      location: null,
      items: [],
      refundBank: null,
      refundBankError: null,
      refundSnapshot: null,
      paymentInfo: c.paymentInfo,
      serverTime: c.serverTime,
    };
  });

  const [isLoading, setIsLoading] = useState<boolean>(!order);
  const [error, setError] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [isCancelling, setIsCancelling] = useState<boolean>(false);
  const [sseConnected, setSseConnected] = useState<boolean>(false);

  const lastManualSyncAtRef = useRef<number>(0);

  const loadPaymentDetail = useCallback(
    async (sync = false) => {
      if (!orderCode) {
        setError('Mã đơn hàng không hợp lệ.');
        setIsLoading(false);
        return;
      }

      if (!order) setIsLoading(true);
      if (sync) setIsSyncing(true);
      setError(null);

      try {
        const detail = await orderService.getOrderPayment(orderCode, { sync });
        syncServerTime(detail.serverTime);
        setOrder(detail);
        if (TERMINAL_STATUSES.has(detail.status)) {
          void refreshActiveSession();
        }
      } catch (err) {
        if (err instanceof ApiError) {
          setError(err.message);
        } else {
          setError('Không thể tải thông tin thanh toán đơn hàng.');
        }
      } finally {
        setIsLoading(false);
        setIsSyncing(false);
      }
    },
    [orderCode, refreshActiveSession] // eslint-disable-line react-hooks/exhaustive-deps
  );

  const syncStatusOnly = useCallback(async () => {
    if (!orderCode) return;
    try {
      const statusDetail = await orderService.getOrderStatus(orderCode);
      syncServerTime(statusDetail.serverTime);
      setOrder((prev) =>
        prev
          ? {
              ...prev,
              ...statusDetail,
              paymentInfo:
                statusDetail.status === 'PAYMENT_PROCESSING'
                  ? prev.paymentInfo
                  : null,
            }
          : {
              ...statusDetail,
              paymentInfo: null,
            }
      );
      if (TERMINAL_STATUSES.has(statusDetail.status)) {
        void refreshActiveSession();
      }
    } catch {
      // Ignore background status poll errors
    }
  }, [orderCode, refreshActiveSession]);

  // Initial fetch
  useEffect(() => {
    void loadPaymentDetail(false);
  }, [orderCode]); // eslint-disable-line react-hooks/exhaustive-deps

  // Realtime SSE stream + status fallback while PAYMENT_PROCESSING
  const currentStatus = order?.status;
  useEffect(() => {
    if (!orderCode) return;
    if (currentStatus && TERMINAL_STATUSES.has(currentStatus)) {
      setSseConnected(false);
      return;
    }

    const unsubscribe = orderService.subscribeOrderEvents(orderCode, {
      onEvent: (_eventName, payload) => {
        setSseConnected(true);
        if (payload.serverTime) {
          syncServerTime(payload.serverTime);
        }
        setOrder((prev) => {
          if (!prev) return prev;
          const merged = payload.order ? { ...prev, ...payload.order } : { ...prev };
          merged.status = payload.status;
          merged.phase = payload.phase;
          if (payload.status !== 'PAYMENT_PROCESSING') {
            merged.paymentInfo = null;
          }
          return merged;
        });

        if (TERMINAL_STATUSES.has(payload.status)) {
          void refreshActiveSession();
          if (payload.status === 'SUCCESS') {
            showToast('Thanh toán thành công! Vé của bạn đã được xác nhận.', 'success');
          } else if (payload.status === 'REFUND_PENDING') {
            showToast(
              'Giao dịch được ghi nhận sau thời gian thanh toán và đã chuyển sang chờ hoàn tiền.',
              'warning'
            );
          }
        }
      },
      onError: () => {
        setSseConnected(false);
      },
      onClose: () => {
        setSseConnected(false);
      },
    });

    const pollTimer = window.setInterval(() => {
      void syncStatusOnly();
    }, 6000);

    return () => {
      unsubscribe();
      window.clearInterval(pollTimer);
    };
  }, [orderCode, currentStatus, refreshActiveSession, showToast, syncStatusOnly]);

  const manualSync = useCallback(async () => {
    const now = Date.now();
    if (now - lastManualSyncAtRef.current < 10_000) {
      await syncStatusOnly();
      return;
    }
    lastManualSyncAtRef.current = now;
    await loadPaymentDetail(true);
  }, [loadPaymentDetail, syncStatusOnly]);

  const cancelOrder = useCallback(async () => {
    if (!orderCode) return false;
    setIsCancelling(true);
    try {
      await orderService.cancelOrder(orderCode);
      await Promise.all([syncStatusOnly(), refreshActiveSession()]);
      showToast('Đã hủy đơn hàng và nhả lại vé.', 'info');
      return true;
    } catch (err) {
      if (err instanceof ApiError) {
        showToast(err.message, 'error');
        await syncStatusOnly();
      } else {
        showToast('Không thể hủy đơn hàng lúc này.', 'error');
      }
      return false;
    } finally {
      setIsCancelling(false);
    }
  }, [orderCode, syncStatusOnly, refreshActiveSession, showToast]);

  return {
    order,
    isLoading,
    error,
    isSyncing,
    isCancelling,
    sseConnected,
    reload: () => loadPaymentDetail(false),
    manualSync,
    syncStatusOnly,
    cancelOrder,
  };
}
