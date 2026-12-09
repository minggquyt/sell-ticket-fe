import type { EventFormErrors, EventFormState } from './eventFormState';

/** Validates the form; returns a map of field key → message (empty = valid). */
export function validateEventForm(state: EventFormState): EventFormErrors {
  const next: EventFormErrors = {};
  if (!state.title.trim()) next.title = 'Tên sự kiện là bắt buộc.';
  if (!state.location.trim()) next.location = 'Địa điểm là bắt buộc.';
  if (state.eventType === 'SEAT_BASED') {
    const total = Number(state.totalSeats);
    if (!state.totalSeats.trim() || !Number.isInteger(total) || total <= 0) {
      next.totalSeats = 'Tổng số ghế phải là số nguyên lớn hơn 0.';
    }
    const price = Number(state.seatPrice);
    if (state.seatPrice.trim() === '' || Number.isNaN(price) || price < 0) {
      next.seatPrice = 'Giá vé phải là số lớn hơn hoặc bằng 0.';
    }
    if (state.rowsCount.trim() !== '') {
      const r = Number(state.rowsCount);
      if (!Number.isInteger(r) || r <= 0 || r > 26 * 27) {
        next.rowsCount = 'Số hàng phải là số nguyên lớn hơn 0.';
      }
    }
    if (state.seatsPerRow.trim() !== '') {
      const s = Number(state.seatsPerRow);
      if (!Number.isInteger(s) || s <= 0) {
        next.seatsPerRow = 'Số ghế mỗi hàng phải là số nguyên lớn hơn 0.';
      }
    }
  } else {
    if (state.zones.length === 0) {
      next.zones = 'ZONE_BASED cần ít nhất một khu vực.';
    }
    state.zones.forEach((zone, index) => {
      if (!zone.zoneName.trim()) {
        next[`zoneName-${index}`] = 'Tên khu vực là bắt buộc.';
      }
      const count = Number(zone.count);
      if (!zone.count.trim() || !Number.isInteger(count) || count <= 0) {
        next[`zoneCount-${index}`] = 'Số lượng vé phải là số nguyên lớn hơn 0.';
      }
      const price = Number(zone.price);
      if (zone.price.trim() === '' || Number.isNaN(price) || price < 0) {
        next[`zonePrice-${index}`] = 'Giá vé phải là số lớn hơn hoặc bằng 0.';
      }
    });
  }
  return next;
}
