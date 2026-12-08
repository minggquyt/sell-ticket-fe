import { useCallback, useEffect, useMemo, useState } from 'react';
import { eventService } from '../../../services/eventService';
import { ApiError } from '../../../types/api';
import type { EventFilterState, EventItem } from '../../../types/event';
import { normalizeSearchText } from '../../../utils/format';

export function useEventsExplore() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<EventFilterState>({
    search: '',
    city: '',
    category: '',
    eventType: '',
  });

  const loadEvents = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await eventService.getEvents();
      const sorted = [...data].sort((a, b) => {
        const ta = Date.parse(a.start_time || '') || 0;
        const tb = Date.parse(b.start_time || '') || 0;
        return ta - tb;
      });
      setEvents(sorted);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Không thể tải danh sách sự kiện.');
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadEvents();
  }, [loadEvents]);

  const cities = useMemo(() => {
    const set = new Set<string>();
    for (const ev of events) {
      if (ev.city && ev.city.trim()) set.add(ev.city.trim());
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'vi'));
  }, [events]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const ev of events) {
      if (ev.category && ev.category.trim()) set.add(ev.category.trim());
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'vi'));
  }, [events]);

  const filteredEvents = useMemo(() => {
    const q = normalizeSearchText(filters.search);
    return events.filter((ev) => {
      if (q) {
        const hay = normalizeSearchText(
          `${ev.title} ${ev.location} ${ev.city ?? ''} ${ev.category ?? ''}`,
        );
        if (!hay.includes(q)) return false;
      }
      if (filters.city && (ev.city || '').trim() !== filters.city) {
        return false;
      }
      if (filters.category && (ev.category || '').trim() !== filters.category) {
        return false;
      }
      if (filters.eventType && ev.event_type !== filters.eventType) {
        return false;
      }
      return true;
    });
  }, [events, filters]);

  const featuredEvent = useMemo(() => events[0] || null, [events]);

  const resetFilters = useCallback(() => {
    setFilters({ search: '', city: '', category: '', eventType: '' });
  }, []);

  return {
    events,
    filteredEvents,
    featuredEvent,
    cities,
    categories,
    filters,
    setFilters,
    resetFilters,
    isLoading,
    error,
    reload: loadEvents,
  };
}
