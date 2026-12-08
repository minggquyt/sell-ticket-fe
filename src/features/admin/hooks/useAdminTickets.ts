import { adminService } from '../../../services/adminService';
import { ApiError } from '../../../types/api';
import type { AdminTicket } from '../../../types/admin';
import { useAdminList } from './useAdminList';

const LOAD_ERROR = 'Không thể tải danh sách vé. Vui lòng thử lại.';

/** Fetches the ticket list (normalised) or throws an Error with a UI message. */
async function fetchTickets(): Promise<AdminTicket[]> {
  try {
    const data = await adminService.getTickets();
    return Array.isArray(data) ? data : [];
  } catch (err) {
    throw new Error(err instanceof ApiError ? err.message : LOAD_ERROR);
  }
}

export function useAdminTickets() {
  const {
    items: tickets,
    isLoading,
    error,
    reload: loadTickets,
  } = useAdminList(fetchTickets, LOAD_ERROR);

  return { tickets, isLoading, error, reload: loadTickets };
}
