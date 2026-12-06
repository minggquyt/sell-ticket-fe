import type { EventItem, EventType, SeatItem, ZoneItem } from '../types/event';
import { requestData } from './httpClient';

export const eventService = {
  getEvents(signal?: AbortSignal): Promise<EventItem[]> {
    return requestData<EventItem[]>('/api/events', {
      method: 'GET',
      auth: false,
      signal,
    });
  },

  getEventSeats(eventId: string, signal?: AbortSignal): Promise<SeatItem[]> {
    return requestData<SeatItem[]>(`/api/events/${encodeURIComponent(eventId)}/details`, {
      method: 'GET',
      auth: false,
      signal,
    });
  },

  getEventZones(eventId: string, signal?: AbortSignal): Promise<ZoneItem[]> {
    return requestData<ZoneItem[]>(
      `/api/events/${encodeURIComponent(eventId)}/details?type=ZONE_BASED`,
      {
        method: 'GET',
        auth: false,
        signal,
      }
    );
  },

  getEventDetailsByType(
    eventId: string,
    type: EventType,
    signal?: AbortSignal
  ): Promise<SeatItem[] | ZoneItem[]> {
    if (type === 'ZONE_BASED') {
      return this.getEventZones(eventId, signal);
    }
    return this.getEventSeats(eventId, signal);
  },
};
