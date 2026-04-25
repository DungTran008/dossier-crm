import type { CalendarEvent, EventType } from '../../types';
import { format } from 'date-fns';

const TYPE_DOT_COLORS: Record<EventType, string> = {
  meeting: 'bg-primary',
  call: 'bg-tertiary',
  'follow-up': 'bg-secondary',
  deadline: 'bg-error',
  other: 'bg-outline',
};

interface EventCardProps {
  event: CalendarEvent;
  onClick?: (event: CalendarEvent) => void;
  compact?: boolean;
}

export default function EventCard({ event, onClick, compact = false }: EventCardProps) {
  if (compact) {
    return (
      <button
        onClick={(e) => { e.stopPropagation(); onClick?.(event); }}
        className="w-full text-left px-1.5 py-0.5 rounded text-[10px] font-body font-medium truncate hover:opacity-80 transition-opacity"
        style={{ backgroundColor: `${event.color || '#386948'}20`, color: event.color || '#386948' }}
        title={event.title}
      >
        {event.title}
      </button>
    );
  }

  return (
    <button
      onClick={() => onClick?.(event)}
      className="w-full text-left p-3 rounded-xl bg-surface-container-lowest border border-outline-variant/20 hover:shadow-md hover:border-primary/30 transition-all group"
    >
      <div className="flex items-start gap-3">
        <div className="w-1 h-full min-h-[32px] rounded-full shrink-0 mt-0.5" style={{ backgroundColor: event.color || '#386948' }} />
        <div className="flex-1 min-w-0">
          <p className="font-body text-sm font-medium text-on-surface group-hover:text-primary transition-colors truncate">
            {event.title}
          </p>
          <p className="font-body text-xs text-on-surface-variant mt-0.5">
            {format(new Date(event.start_time), 'HH:mm')} – {format(new Date(event.end_time), 'HH:mm')}
          </p>
          {event.lead && (
            <p className="font-label text-[10px] text-tertiary mt-1 truncate">
              👤 {(event.lead as unknown as { name: string }).name}
            </p>
          )}
        </div>
      </div>
    </button>
  );
}
