import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { bookingService } from '../../../services/bookingService';
import { eventService } from '../../../services/eventService';
import { ApiError } from '../../../types/api';
import type {
  ReservePartialData,
  SessionSeat,
  ZoneQuantitySelection,
} from '../../../types/booking';
import type { EventItem, SeatItem, ZoneItem } from '../../../types/event';
import { syncServerTime } from '../../../utils/serverTime';
import {
  getErrorMessageByCode,
  MAX_TICKETS_PER_SESSION,
} from '../../../utils/statusMaps';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';

export function useEventBooking(eventId: string | undefined) {
  const {
    user,
    isAuthenticated,
    activeSession,
    refreshActiveSession,
  } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [event, setEvent] = useState<EventItem | null>(null);
  const [seats, setSeats] = useState<SeatItem[]>([]);
  const [zones, setZones] = useState<ZoneItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedSeatIds, setSelectedSeatIds] = useState<string[]>([]);
  const [zoneQuantities, setZoneQuantities] = useState<Record<string, number>>({});
  const [partialModal, setPartialModal] = useState<ReservePartialData | null>(null);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const loadData = useCallback(async () => {
    if (!eventId) {
      setError('Không tìm thấy mã sự kiện.');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const allEvents = await eventService.getEvents();
      const found = allEvents.find((item) => item.id === eventId) || null;
      if (!found) {
        setEvent(null);
        setError('Sự kiện không tồn tại hoặc đã bị gỡ.');
        setIsLoading(false);
        return;
      }

      setEvent(found);

      if (found.event_type === 'ZONE_BASED') {
        const zoneList = await eventService.getEventZones(found.id);
        setZones(
          zoneList.map((zone) => ({
            ...zone,
            price: Number(zone.price) || 0,
            available_count: Number(zone.available_count) || 0,
            total_count: Number(zone.total_count) || 0,
          }))
        );
        setSeats([]);
      } else {
        const seatList = await eventService.getEventSeats(found.id);
        setSeats(seatList);
        setSelectedSeatIds((prev) =>
          prev.filter((seatId) =>
            seatList.some((seat) => seat.id === seatId && seat.status === 'AVAILABLE')
          )
        );
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Không thể tải thông tin chi tiết sự kiện.');
      }
    } finally {
      setIsLoading(false);
    }
  }, [eventId]);

  const reloadDetailsOnly = useCallback(async () => {
    if (!event) return;
    try {
      if (event.event_type === 'ZONE_BASED') {
        const zoneList = await eventService.getEventZones(event.id);
        setZones(zoneList.map((zone) => ({
          ...zone,
          price: Number(zone.price) || 0,
          available_count: Number(zone.available_count) || 0,
          total_count: Number(zone.total_count) || 0,
        })));
      } else {
        const seatList = await eventService.getEventSeats(event.id);
        setSeats(seatList);
        setSelectedSeatIds((prev) =>
          prev.filter((seatId) =>
            seatList.some((seat) => seat.id === seatId && seat.status === 'AVAILABLE')
          )
        );
      }
    } catch {
      // Ignore silent refresh error
    }
  }, [event]);

  useEffect(() => {
    void loadData();
    if (isAuthenticated && user?.role === 'CUSTOMER') {
      void refreshActiveSession();
    }
  }, [loadData, isAuthenticated, user?.role]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!eventId || !event) return;
    const pollTimer = window.setInterval(() => {
      void reloadDetailsOnly();
    }, 2500);
    return () => window.clearInterval(pollTimer);
  }, [eventId, event, reloadDetailsOnly]);

  const isBlockedByOtherEvent = Boolean(
    activeSession && eventId && activeSession.eventId !== eventId
  );

  const currentHeldSession = useMemo(() => {
    if (!activeSession || !eventId) return null;
    if (activeSession.eventId !== eventId) return null;
    return activeSession;
  }, [activeSession, eventId]);

  const isHeldMode = currentHeldSession?.step === 'RESERVED';
  const isPayingCurrentEvent = currentHeldSession?.step === 'PAYMENT_PROCESSING';

  const heldSeats: SessionSeat[] = useMemo(
    () => (isHeldMode ? currentHeldSession?.seats || [] : []),
    [isHeldMode, currentHeldSession]
  );

  const selectedSeats: SeatItem[] = useMemo(() => {
    const idSet = new Set(selectedSeatIds);
    return seats.filter((s) => idSet.has(s.id));
  }, [seats, selectedSeatIds]);

  const totalZoneTickets = useMemo(
    () => Object.values(zoneQuantities).reduce((sum, qty) => sum + qty, 0),
    [zoneQuantities]
  );

  const ensureCanBook = useCallback((): boolean => {
    if (!isAuthenticated) {
      showToast('Vui lòng đăng nhập để giữ vé.', 'info');
      navigate('/login', {
        state: { from: `${location.pathname}${location.search}` },
      });
      return false;
    }
    if (user?.role !== 'CUSTOMER') {
      setBookingError('Chỉ tài khoản Khách hàng (CUSTOMER) mới có thể đặt vé.');
      return false;
    }
    if (isBlockedByOtherEvent) {
      setBookingError(
        `Bạn đang có phiên giữ vé ở sự kiện "${activeSession?.eventTitle}". Vui lòng hoàn tất hoặc hủy phiên đó trước.`
      );
      return false;
    }
    return true;
  }, [
    isAuthenticated,
    user?.role,
    isBlockedByOtherEvent,
    activeSession?.eventTitle,
    navigate,
    location.pathname,
    location.search,
    showToast,
  ]);

  const toggleSeat = useCallback(
    (seat: SeatItem) => {
      if (isHeldMode || isPayingCurrentEvent || isBlockedByOtherEvent) return;
      if (seat.status !== 'AVAILABLE') return;

      setBookingError(null);
      setSelectedSeatIds((prev) => {
        if (prev.includes(seat.id)) {
          return prev.filter((id) => id !== seat.id);
        }
        if (prev.length >= MAX_TICKETS_PER_SESSION) {
          showToast(
            `Mỗi phiên chỉ được giữ tối đa ${MAX_TICKETS_PER_SESSION} ghế.`,
            'warning'
          );
          return prev;
        }
        return [...prev, seat.id];
      });
    },
    [isHeldMode, isPayingCurrentEvent, isBlockedByOtherEvent, showToast]
  );

  const adjustZoneQuantity = useCallback(
    (zoneName: string, delta: number, availableCount: number) => {
      if (isHeldMode || isPayingCurrentEvent || isBlockedByOtherEvent) return;
      setBookingError(null);

      setZoneQuantities((prev) => {
        const current = prev[zoneName] || 0;
        const currentTotal = Object.values(prev).reduce((a, b) => a + b, 0);

        if (delta > 0) {
          if (currentTotal >= MAX_TICKETS_PER_SESSION) {
            showToast(
              `Tổng số vé giữ tối đa là ${MAX_TICKETS_PER_SESSION} vé/phiên.`,
              'warning'
            );
            return prev;
          }
          if (current >= availableCount) {
            showToast(`Hạng vé ${zoneName} chỉ còn ${availableCount} vé.`, 'warning');
            return prev;
          }
          return { ...prev, [zoneName]: current + 1 };
        }

        const nextVal = Math.max(0, current + delta);
        const copy = { ...prev, [zoneName]: nextVal };
        if (nextVal === 0) delete copy[zoneName];
        return copy;
      });
    },
    [isHeldMode, isPayingCurrentEvent, isBlockedByOtherEvent, showToast]
  );

  const handleBookingApiError = useCallback(
    async (err: unknown, defaultMsg: string) => {
      if (err instanceof ApiError) {
        const msg = getErrorMessageByCode(err.code, err.message);
        setBookingError(msg);
        showToast(msg, 'error');
        if (err.code === 'USER_HAS_ACTIVE_HOLD') {
          await refreshActiveSession();
        }
        await reloadDetailsOnly();
      } else {
        setBookingError(defaultMsg);
      }
    },
    [refreshActiveSession, reloadDetailsOnly, showToast]
  );

  const reserveSeats = useCallback(async () => {
    if (!ensureCanBook()) return;
    if (selectedSeatIds.length === 0) {
      setBookingError('Vui lòng chọn ít nhất 1 ghế.');
      return;
    }
    if (selectedSeatIds.length > MAX_TICKETS_PER_SESSION) {
      setBookingError(`Chỉ được chọn tối đa ${MAX_TICKETS_PER_SESSION} ghế.`);
      return;
    }

    setIsSubmitting(true);
    setBookingError(null);

    try {
      const envelope = await bookingService.reserveSeats({
        seatIds: selectedSeatIds,
      });

      if (envelope.success && envelope.data.code === 'FULLY_RESERVED') {
        syncServerTime(envelope.data.serverTime);
        setSelectedSeatIds([]);
        await Promise.all([refreshActiveSession(), reloadDetailsOnly()]);
        showToast(
          `Đã giữ thành công ${envelope.data.seats.length} ghế!`,
          'success'
        );
      } else if (
        !envelope.success &&
        envelope.data.code === 'PARTIAL_AVAILABILITY'
      ) {
        setPartialModal(envelope.data as ReservePartialData);
      } else {
        setBookingError(envelope.message || 'Không thể giữ ghế.');
      }
    } catch (err) {
      await handleBookingApiError(err, 'Không thể giữ ghế. Vui lòng thử lại.');
    } finally {
      setIsSubmitting(false);
    }
  }, [
    ensureCanBook,
    selectedSeatIds,
    refreshActiveSession,
    reloadDetailsOnly,
    showToast,
    handleBookingApiError,
  ]);

  const confirmPartialHold = useCallback(async () => {
    if (!partialModal) return;
    setIsSubmitting(true);
    setBookingError(null);

    try {
      const res = await bookingService.confirmPartialHold({
        confirmSeatIds: partialModal.availableSeatIds,
      });
      syncServerTime(res.serverTime);
      setPartialModal(null);
      setSelectedSeatIds([]);
      await Promise.all([refreshActiveSession(), reloadDetailsOnly()]);
      showToast(`Đã giữ thành công ${res.seats.length} ghế còn trống!`, 'success');
    } catch (err) {
      setPartialModal(null);
      await handleBookingApiError(
        err,
        'Không thể giữ phần ghế còn lại. Vui lòng chọn lại.'
      );
    } finally {
      setIsSubmitting(false);
    }
  }, [
    partialModal,
    refreshActiveSession,
    reloadDetailsOnly,
    showToast,
    handleBookingApiError,
  ]);

  const reserveZones = useCallback(async () => {
    if (!event || !ensureCanBook()) return;
    const selections: ZoneQuantitySelection[] = Object.entries(zoneQuantities)
      .filter(([, qty]) => qty > 0)
      .map(([zoneName, quantity]) => ({ zoneName, quantity }));

    const total = selections.reduce((s, item) => s + item.quantity, 0);
    if (total === 0) {
      setBookingError('Vui lòng chọn ít nhất 1 vé.');
      return;
    }
    if (total > MAX_TICKETS_PER_SESSION) {
      setBookingError(`Chỉ được giữ tối đa ${MAX_TICKETS_PER_SESSION} vé mỗi phiên.`);
      return;
    }

    setIsSubmitting(true);
    setBookingError(null);

    try {
      const res = await bookingService.reserveZone({
        eventId: event.id,
        zones: selections,
      });
      syncServerTime(res.serverTime);
      setZoneQuantities({});
      await Promise.all([refreshActiveSession(), reloadDetailsOnly()]);
      showToast(
        `Đã tự động phân bổ và giữ ${res.totalTickets} vé!`,
        'success'
      );
    } catch (err) {
      await handleBookingApiError(
        err,
        'Không thể giữ vé theo hạng. Vui lòng thử lại.'
      );
    } finally {
      setIsSubmitting(false);
    }
  }, [
    event,
    ensureCanBook,
    zoneQuantities,
    refreshActiveSession,
    reloadDetailsOnly,
    showToast,
    handleBookingApiError,
  ]);

  const releaseHold = useCallback(async () => {
    setIsSubmitting(true);
    setBookingError(null);
    try {
      await bookingService.releaseSeats({ seatIds: [] });
      await Promise.all([refreshActiveSession(), reloadDetailsOnly()]);
      showToast('Đã hủy giữ chỗ. Bạn có thể chọn lại vé mới.', 'info');
    } catch (err) {
      await handleBookingApiError(err, 'Không thể hủy giữ chỗ.');
    } finally {
      setIsSubmitting(false);
    }
  }, [refreshActiveSession, reloadDetailsOnly, showToast, handleBookingApiError]);

  const startCheckout = useCallback(async () => {
    if (!currentHeldSession || heldSeats.length === 0) return;
    setIsSubmitting(true);
    setBookingError(null);

    try {
      const seatIds = heldSeats.map((s) => s.id);
      const origin = window.location.origin;
      const res = await bookingService.startCheckout({
        seatIds,
        returnUrl: `${origin}/orders`,
        cancelUrl: `${origin}/events/${currentHeldSession.eventId}`,
      });
      syncServerTime(res.serverTime);
      await refreshActiveSession();
      navigate(`/payment/${res.orderCode}`, {
        state: { initialCheckout: res, eventTitle: event?.title },
      });
    } catch (err) {
      await handleBookingApiError(
        err,
        'Không thể khởi tạo thanh toán VietQR. Vui lòng thử lại.'
      );
    } finally {
      setIsSubmitting(false);
    }
  }, [
    currentHeldSession,
    heldSeats,
    refreshActiveSession,
    navigate,
    event?.title,
    handleBookingApiError,
  ]);

  const handleHoldExpired = useCallback(async () => {
    showToast('Thời gian giữ chỗ đã hết. Ghế đã được mở lại.', 'warning');
    await Promise.all([refreshActiveSession(), reloadDetailsOnly()]);
  }, [refreshActiveSession, reloadDetailsOnly, showToast]);

  return {
    event,
    seats,
    zones,
    isLoading,
    error,
    reload: loadData,
    selectedSeatIds,
    selectedSeats,
    zoneQuantities,
    totalZoneTickets,
    isBlockedByOtherEvent,
    activeSession,
    currentHeldSession,
    isHeldMode,
    isPayingCurrentEvent,
    heldSeats,
    bookingError,
    isSubmitting,
    partialModal,
    closePartialModal: () => setPartialModal(null),
    toggleSeat,
    adjustZoneQuantity,
    reserveSeats,
    confirmPartialHold,
    reserveZones,
    releaseHold,
    startCheckout,
    handleHoldExpired,
  };
}
