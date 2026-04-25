import { useMemo } from 'react';
import {
  startOfMonth, endOfMonth, startOfWeek, endOfWeek,
  eachDayOfInterval, isSameMonth, isSameDay, isToday, format,
  startOfDay, addHours, isBefore, isAfter
} from 'date-fns';
import { vi } from 'date-fns/locale';
import type { CalendarEvent } from '../../types';
import EventCard from './EventCard';

type ViewMode = 'month' | 'week' | 'day';

interface CalendarGridProps {
  currentDate: Date;
  viewMode: ViewMode;
  events: CalendarEvent[];
  onDateClick: (date: Date) => void;
  onEventClick: (event: CalendarEvent) => void;
}

const WEEKDAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const HOURS = Array.from({ length: 24 }, (_, i) => i);

export default function CalendarGrid({ currentDate, viewMode, events, onDateClick, onEventClick }: CalendarGridProps) {
  if (viewMode === 'month') return <MonthView currentDate={currentDate} events={events} onDateClick={onDateClick} onEventClick={onEventClick} />;
  if (viewMode === 'week') return <WeekView currentDate={currentDate} events={events} onDateClick={onDateClick} onEventClick={onEventClick} />;
  return <DayView currentDate={currentDate} events={events} onDateClick={onDateClick} onEventClick={onEventClick} />;
}

// ============================================================
// MONTH VIEW
// ============================================================
function MonthView({ currentDate, events, onDateClick, onEventClick }: Omit<CalendarGridProps, 'viewMode'>) {
  const days = useMemo(() => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);
    const calStart = startOfWeek(monthStart, { weekStartsOn: 1 });
    const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
    return eachDayOfInterval({ start: calStart, end: calEnd });
  }, [currentDate]);

  const getEventsForDay = (day: Date) =>
    events.filter((e) => isSameDay(new Date(e.start_time), day));

  return (
    <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/20 overflow-hidden">
      {/* Header */}
      <div className="grid grid-cols-7 bg-surface-container-low/50">
        {WEEKDAYS.map((d) => (
          <div key={d} className="py-3 text-center font-label text-xs uppercase tracking-wider text-on-surface-variant font-semibold">
            {d}
          </div>
        ))}
      </div>
      {/* Days Grid */}
      <div className="grid grid-cols-7 auto-rows-[minmax(100px,1fr)]">
        {days.map((day) => {
          const inMonth = isSameMonth(day, currentDate);
          const today = isToday(day);
          const dayEvents = getEventsForDay(day);

          return (
            <div
              key={day.toISOString()}
              onClick={() => onDateClick(day)}
              className={`border-t border-r border-outline-variant/10 p-1.5 cursor-pointer hover:bg-surface-container-low/30 transition-colors ${
                !inMonth ? 'opacity-40' : ''
              }`}
            >
              <div className={`w-7 h-7 flex items-center justify-center rounded-full text-xs font-body font-medium mb-1 ${
                today
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface'
              }`}>
                {format(day, 'd')}
              </div>
              <div className="space-y-0.5">
                {dayEvents.slice(0, 3).map((e) => (
                  <EventCard key={e.id} event={e} onClick={onEventClick} compact />
                ))}
                {dayEvents.length > 3 && (
                  <p className="text-[10px] font-body text-on-surface-variant pl-1">+{dayEvents.length - 3} khác</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================
// WEEK VIEW
// ============================================================
function WeekView({ currentDate, events, onDateClick, onEventClick }: Omit<CalendarGridProps, 'viewMode'>) {
  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
  const weekDays = useMemo(() => eachDayOfInterval({ start: weekStart, end: endOfWeek(currentDate, { weekStartsOn: 1 }) }), [currentDate]);

  const getEventsForDayHour = (day: Date, hour: number) => {
    const slotStart = addHours(startOfDay(day), hour);
    const slotEnd = addHours(slotStart, 1);
    return events.filter((e) => {
      const eStart = new Date(e.start_time);
      return isSameDay(eStart, day) && eStart.getHours() === hour;
    });
  };

  return (
    <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/20 overflow-hidden">
      {/* Header */}
      <div className="grid grid-cols-[60px_repeat(7,1fr)] bg-surface-container-low/50 sticky top-0 z-10">
        <div className="py-3"></div>
        {weekDays.map((day) => (
          <div key={day.toISOString()} className={`py-3 text-center border-l border-outline-variant/10 ${isToday(day) ? 'bg-primary/5' : ''}`}>
            <p className="font-label text-xs uppercase text-on-surface-variant">{format(day, 'EEE', { locale: vi })}</p>
            <p className={`font-body text-lg font-medium ${isToday(day) ? 'text-primary' : 'text-on-surface'}`}>{format(day, 'd')}</p>
          </div>
        ))}
      </div>
      {/* Time Grid */}
      <div className="max-h-[600px] overflow-y-auto">
        {HOURS.filter(h => h >= 6 && h <= 22).map((hour) => (
          <div key={hour} className="grid grid-cols-[60px_repeat(7,1fr)] min-h-[48px]">
            <div className="text-right pr-2 py-1 font-label text-[10px] text-on-surface-variant border-t border-outline-variant/10">
              {`${hour.toString().padStart(2, '0')}:00`}
            </div>
            {weekDays.map((day) => {
              const slotEvents = getEventsForDayHour(day, hour);
              return (
                <div
                  key={day.toISOString() + hour}
                  onClick={() => { const d = new Date(day); d.setHours(hour); onDateClick(d); }}
                  className="border-t border-l border-outline-variant/10 p-0.5 cursor-pointer hover:bg-surface-container-low/30 transition-colors"
                >
                  {slotEvents.map((e) => (
                    <EventCard key={e.id} event={e} onClick={onEventClick} compact />
                  ))}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================
// DAY VIEW
// ============================================================
function DayView({ currentDate, events, onDateClick, onEventClick }: Omit<CalendarGridProps, 'viewMode'>) {
  const dayEvents = events.filter((e) => isSameDay(new Date(e.start_time), currentDate));

  return (
    <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/20 overflow-hidden">
      <div className="px-6 py-4 bg-surface-container-low/50 border-b border-outline-variant/10">
        <h3 className="font-headline text-xl text-on-surface">
          {format(currentDate, "EEEE, dd MMMM yyyy", { locale: vi })}
        </h3>
      </div>
      <div className="max-h-[600px] overflow-y-auto">
        {HOURS.filter(h => h >= 6 && h <= 22).map((hour) => {
          const hourEvents = dayEvents.filter((e) => new Date(e.start_time).getHours() === hour);
          return (
            <div
              key={hour}
              onClick={() => { const d = new Date(currentDate); d.setHours(hour); onDateClick(d); }}
              className="grid grid-cols-[80px_1fr] min-h-[56px] border-t border-outline-variant/10 cursor-pointer hover:bg-surface-container-low/20 transition-colors"
            >
              <div className="text-right pr-4 py-2 font-label text-xs text-on-surface-variant">
                {`${hour.toString().padStart(2, '0')}:00`}
              </div>
              <div className="p-1 space-y-1 border-l border-outline-variant/10">
                {hourEvents.map((e) => (
                  <EventCard key={e.id} event={e} onClick={onEventClick} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
