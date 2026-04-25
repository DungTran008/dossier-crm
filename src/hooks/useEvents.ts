import { useCallback, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type { CalendarEvent } from '../types';

interface UseEventsOptions {
  autoFetch?: boolean;
}

export function useEvents(options: UseEventsOptions = {}) {
  const { autoFetch = true } = options;
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // DB uses full_name, UI expects name in the lead join
  const EVENTS_SELECT = '*, lead:leads(id, full_name)';

  // Map DB row → CalendarEvent (normalize lead.full_name → lead.name)
  const mapRow = (row: any): CalendarEvent => {
    const lead = row.lead
      ? { id: row.lead.id, name: row.lead.full_name || row.lead.name || '' }
      : undefined;
    return { ...row, lead };
  };

  const fetchEvents = useCallback(async (startDate?: string, endDate?: string) => {
    setLoading(true);
    setError(null);
    if (!isSupabaseConfigured) {
      setEvents([]);
      setLoading(false);
      return;
    }
    try {
      let query = supabase
        .from('events')
        .select(EVENTS_SELECT)
        .order('start_time', { ascending: true });

      if (startDate) {
        query = query.gte('start_time', startDate);
      }
      if (endDate) {
        query = query.lte('start_time', endDate);
      }

      const { data, error: err } = await query;
      if (err) throw err;
      setEvents((data || []).map(mapRow));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to fetch events');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (autoFetch) fetchEvents();
  }, [autoFetch, fetchEvents]);

  async function createEvent(event: Omit<CalendarEvent, 'id' | 'created_at' | 'updated_at' | 'lead'>): Promise<CalendarEvent | null> {
    // Get current user to set created_by (required by RLS)
    const { data: userData } = await supabase.auth.getUser();
    const userId = userData.user?.id;

    const insertData = {
      ...event,
      created_by: userId,
    };

    const { data, error } = await supabase
      .from('events')
      .insert(insertData)
      .select(EVENTS_SELECT)
      .single();
    if (error) throw error;
    const mapped = mapRow(data);
    setEvents((prev) => [...prev, mapped].sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime()));
    return mapped;
  }

  async function updateEvent(id: string, updates: Partial<CalendarEvent>): Promise<CalendarEvent | null> {
    // Remove nested lead object from updates
    const { lead, ...cleanUpdates } = updates as CalendarEvent;
    const { data, error } = await supabase
      .from('events')
      .update({ ...cleanUpdates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select(EVENTS_SELECT)
      .single();
    if (error) throw error;
    const mapped = mapRow(data);
    setEvents((prev) => prev.map((e) => (e.id === id ? mapped : e)));
    return mapped;
  }

  async function deleteEvent(id: string): Promise<boolean> {
    const { error } = await supabase.from('events').delete().eq('id', id);
    if (error) throw error;
    setEvents((prev) => prev.filter((e) => e.id !== id));
    return true;
  }

  async function getUpcomingEvents(limit = 5): Promise<CalendarEvent[]> {
    if (!isSupabaseConfigured) return [];
    const now = new Date().toISOString();
    const { data } = await supabase
      .from('events')
      .select(EVENTS_SELECT)
      .gte('start_time', now)
      .order('start_time', { ascending: true })
      .limit(limit);
    return (data || []).map(mapRow);
  }

  return {
    events,
    loading,
    error,
    fetchEvents,
    createEvent,
    updateEvent,
    deleteEvent,
    getUpcomingEvents,
  };
}
