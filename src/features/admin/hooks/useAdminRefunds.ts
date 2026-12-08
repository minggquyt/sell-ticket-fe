import { useCallback, useState } from 'react';
import { adminService } from '../../../services/adminService';
import { ApiError } from '../../../types/api';
import type {
  AdminRefundItem,
  ConfirmRefundRequest,
} from '../../../types/admin';
import { useToast } from '../../../hooks/useToast';
import { useAdminList } from './useAdminList';

const LOAD_ERROR = 'Không thể tải danh sách hoàn tiền. Vui lòng thử lại.';

/** Fetches the refund list (normalised) or throws an Error with a UI message. */
async function fetchRefunds(): Promise<AdminRefundItem[]> {
  try {
    const data = await adminService.getRefunds();
    return Array.isArray(data) ? data : [];
  } catch (err) {
    throw new Error(err instanceof ApiError ? err.message : LOAD_ERROR);
  }
}

export function useAdminRefunds() {
  const { showToast } = useToast();
  const {
    items: refunds,
    isLoading,
    error,
    reload: loadRefunds,
  } = useAdminList(fetchRefunds, LOAD_ERROR);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const confirmRefund = useCallback(
    async (orderCode: number, payload: ConfirmRefundRequest) => {
      setIsSubmitting(true);
      try {
        await adminService.confirmRefund(orderCode, payload);
        showToast(`Đã xác nhận hoàn tiền cho đơn #${orderCode}.`, 'success');
        await loadRefunds();
        return true;
      } catch (err) {
        showToast(
          err instanceof ApiError
            ? err.message
            : 'Không thể xác nhận hoàn tiền. Vui lòng thử lại.',
          'error'
        );
        return false;
      } finally {
        setIsSubmitting(false);
      }
    },
    [loadRefunds, showToast]
  );

  const reportBankError = useCallback(
    async (orderCode: number, reason: string) => {
      setIsSubmitting(true);
      try {
        await adminService.reportRefundBankError(orderCode, { reason });
        showToast(
          `Đã báo sai thông tin ngân hàng cho đơn #${orderCode}.`,
          'success'
        );
        await loadRefunds();
        return true;
      } catch (err) {
        showToast(
          err instanceof ApiError
            ? err.message
            : 'Không thể gửi báo lỗi ngân hàng. Vui lòng thử lại.',
          'error'
        );
        return false;
      } finally {
        setIsSubmitting(false);
      }
    },
    [loadRefunds, showToast]
  );

  return {
    refunds,
    isLoading,
    error,
    isSubmitting,
    reload: loadRefunds,
    confirmRefund,
    reportBankError,
  };
}
