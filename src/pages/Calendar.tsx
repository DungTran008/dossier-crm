import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { addMonths, subMonths, addWeeks, subWeeks, addDays, subDays, format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, startOfDay, endOfDay } from 'date-fns';
import { vi } from 'date-fns/locale';
import { useEvents } from '../hooks/useEvents';
import CalendarGrid from '../components/calendar/CalendarGrid';
import EventModal from '../components/calendar/EventModal';
import EventCard from '../components/calendar/EventCard';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import type { CalendarEvent } from '../types';

type ViewMode = 'month' | 'week' | 'day';

export default function CalendarPage() {
  const { events, loading, fetchEvents, createEvent, updateEvent, deleteEvent } = useEvents({ autoFetch: false });

  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<ViewMode>('month');
  const [modalOpen, setModalOpen] = useState(false);
  const [editEvent, setEditEvent] = useState<CalendarEvent | null>(null);
  const [defaultDate, setDefaultDate] = useState<Date>(new Date());

  // Fetch events when date/view changes
  useEffect(() => {
    let start: Date, end: Date;
    if (viewMode === 'month') {
      start = startOfWeek(startOfMonth(currentDate), { weekStartsOn: 1 });
      end = endOfWeek(endOfMonth(currentDate), { weekStartsOn: 1 });
    } else if (viewMode === 'week') {
      start = startOfWeek(currentDate, { weekStartsOn: 1 });
      end = endOfWeek(currentDate, { weekStartsOn: 1 });
    } else {
      start = startOfDay(currentDate);
      end = endOfDay(currentDate);
    }
    fetchEvents(start.toISOString(), end.toISOString());
  }, [currentDate, viewMode]);

  const navigate = (dir: 'prev' | 'next') => {
    const fn = dir === 'next'
      ? viewMode === 'month' ? addMonths : viewMode === 'week' ? addWeeks : addDays
      : viewMode === 'month' ? subMonths : viewMode === 'week' ? subWeeks : subDays;
    setCurrentDate(fn(currentDate, 1));
  };

  const goToday = () => setCurrentDate(new Date());

  const handleDateClick = (date: Date) => {
    setEditEvent(null);
    setDefaultDate(date);
    setModalOpen(true);
  };

  const handleEventClick = (event: CalendarEvent) => {
    setEditEvent(event);
    setModalOpen(true);
  };

  const handleSave = async (data: Omit<CalendarEvent, 'id' | 'created_at' | 'updated_at' | 'lead'>) => {
    if (editEvent) {
      await updateEvent(editEvent.id, data);
    } else {
      await createEvent(data);
    }
  };

  const handleDelete = async (id: string) => {
    await deleteEvent(id);
  };

  // Upcoming sidebar events
  const upcomingEvents = events
    .filter((e) => new Date(e.start_time) >= new Date())
    .slice(0, 6);

  return (
    <div className="p-6 md:p-8 lg:p-10 max-w-[1400px] mx-auto w-full">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-headline text-3xl md:text-4xl text-on-surface tracking-tight">Calendar</h1>
          <p className="font-body text-on-surface-variant mt-1">
            {format(currentDate, viewMode === 'month' ? 'MMMM yyyy' : viewMode === 'week' ? "'Tuần' w, MMMM yyyy" : "EEEE, dd MMMM yyyy", { locale: vi })}
          </p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          {/* View Toggle */}
          <div className="flex bg-surface-container-low rounded-lg p-1">
            {(['month', 'week', 'day'] as ViewMode[]).map((v) => (
              <button
                key={v}
                onClick={() => setViewMode(v)}
                className={`px-3 py-1.5 rounded-md font-body text-xs font-medium transition-colors capitalize ${
                  viewMode === v ? 'bg-primary text-on-primary shadow-sm' : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {v === 'month' ? 'Tháng' : v === 'week' ? 'Tuần' : 'Ngày'}
              </button>
            ))}
          </div>

          {/* Navigation */}
          <div className="flex items-center gap-1">
            <button onClick={() => navigate('prev')} className="p-2 rounded-lg hover:bg-surface-container-low transition-colors text-on-surface-variant">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button onClick={goToday} className="px-3 py-1.5 rounded-lg font-body text-xs font-medium text-primary hover:bg-primary/5 transition-colors">
              Hôm nay
            </button>
            <button onClick={() => navigate('next')} className="p-2 rounded-lg hover:bg-surface-container-low transition-colors text-on-surface-variant">
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Add Event */}
          <button
            onClick={() => { setEditEvent(null); setDefaultDate(new Date()); setModalOpen(true); }}
            className="flex items-center gap-2 bg-gradient-to-br from-primary to-primary-container text-on-primary px-5 py-2.5 rounded-lg shadow-sm hover:shadow-md transition-all font-body text-sm font-medium"
          >
            <Plus className="w-4 h-4" /> Tạo sự kiện
          </button>
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Calendar Grid */}
        <div className="lg:col-span-3">
          {loading ? (
            <LoadingSpinner size="lg" message="Đang tải lịch..." />
          ) : (
            <CalendarGrid
              currentDate={currentDate}
              viewMode={viewMode}
              events={events}
              onDateClick={handleDateClick}
              onEventClick={handleEventClick}
            />
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/20 p-5">
            <h3 className="font-headline text-lg text-on-surface mb-4">Sự kiện sắp tới</h3>
            {upcomingEvents.length === 0 ? (
              <p className="font-body text-sm text-on-surface-variant text-center py-4">Không có sự kiện.</p>
            ) : (
              <div className="space-y-3">
                {upcomingEvents.map((e) => (
                  <EventCard key={e.id} event={e} onClick={handleEventClick} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Event Modal */}
      <EventModal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditEvent(null); }}
        event={editEvent}
        defaultDate={defaultDate}
        onSave={handleSave}
        onDelete={handleDelete}
      />
    </div>
  );
}
