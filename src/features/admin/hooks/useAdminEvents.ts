import { useCallback, useState } from 'react';
import { adminService } from '../../../services/adminService';
import { eventService } from '../../../services/eventService';
import { ApiError } from '../../../types/api';
import type { AdminEventRequest } from '../../../types/admin';
import type { EventItem } from '../../../types/event';
import { useToast } from '../../../hooks/useToast';
import { useAdminList } from './useAdminList';

const LOAD_ERROR = 'Không thể tải danh sách sự kiện. Vui lòng thử lại.';

/** Fetches the event list (normalised) or throws an Error with a UI message. */
async function fetchEvents(): Promise<EventItem[]> {
  try {
    const data = await eventService.getEvents();
    return Array.isArray(data) ? data : [];
  } catch (err) {
    throw new Error(err instanceof ApiError ? err.message : LOAD_ERROR);
  }
}

export function useAdminEvents() {
  const { showToast } = useToast();
  const {
    items: events,
    isLoading,
    error,
    reload: loadEvents,
  } = useAdminList(fetchEvents, LOAD_ERROR);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const saveEvent = useCallback(
    async (payload: AdminEventRequest, editingId?: string | null) => {
      setIsSaving(true);
      try {
        if (editingId) {
          await adminService.updateEvent(editingId, payload);
          showToast('Cập nhật sự kiện thành công.', 'success');
        } else {
          await adminService.createEvent(payload);
          showToast('Tạo sự kiện thành công.', 'success');
        }
        await loadEvents();
        return true;
      } catch (err) {
        showToast(
          err instanceof ApiError
            ? err.message
            : 'Không thể lưu sự kiện. Vui lòng thử lại.',
          'error'
        );
        return false;
      } finally {
        setIsSaving(false);
      }
    },
    [loadEvents, showToast]
  );

  /** Returns the BE error message so the delete modal can show it clearly. */
  const deleteEvent = useCallback(
    async (eventId: string): Promise<{ ok: boolean; message?: string }> => {
      setIsDeleting(true);
      try {
        await adminService.deleteEvent(eventId);
        showToast('Đã xóa sự kiện.', 'success');
        await loadEvents();
        return { ok: true };
      } catch (err) {
        const message =
          err instanceof ApiError
            ? err.message
            : 'Không thể xóa sự kiện. Vui lòng thử lại.';
        return { ok: false, message };
      } finally {
        setIsDeleting(false);
      }
    },
    [loadEvents, showToast]
  );

  return {
    events,
    isLoading,
    error,
    isSaving,
    isDeleting,
    reload: loadEvents,
    saveEvent,
    deleteEvent,
  };
}
