import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import type { CalendarEvent, EventType } from '../../types';
import { EVENT_TYPE_LABELS, EVENT_COLORS } from '../../types';
import { supabase } from '../../lib/supabase';

type LeadOption = { id: string; name: string };

interface EventModalProps {
  isOpen: boolean;
  onClose: () => void;
  event?: CalendarEvent | null;
  defaultDate?: Date;
  onSave: (data: Omit<CalendarEvent, 'id' | 'created_at' | 'updated_at' | 'lead'>) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
}

export default function EventModal({ isOpen, onClose, event, defaultDate, onSave, onDelete }: EventModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [allDay, setAllDay] = useState(false);
  const [type, setType] = useState<EventType>('meeting');
  const [color, setColor] = useState('#386948');
  const [leadId, setLeadId] = useState('');
  const [leads, setLeads] = useState<LeadOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      // Load leads for dropdown (DB column is full_name)
      supabase.from('leads').select('id, full_name').order('full_name').then(({ data }) => {
        setLeads((data || []).map((l: any) => ({ id: l.id, name: l.full_name || '' })));
      });

      if (event) {
        setTitle(event.title);
        setDescription(event.description || '');
        setStartTime(event.start_time.slice(0, 16));
        setEndTime(event.end_time.slice(0, 16));
        setAllDay(event.all_day);
        setType(event.type);
        setColor(event.color);
        setLeadId(event.lead_id || '');
      } else {
        const d = defaultDate || new Date();
        const start = new Date(d);
        start.setMinutes(0, 0, 0);
        const end = new Date(start);
        end.setHours(end.getHours() + 1);
        setTitle('');
        setDescription('');
        setStartTime(formatDateTimeLocal(start));
        setEndTime(formatDateTimeLocal(end));
        setAllDay(false);
        setType('meeting');
        setColor('#386948');
        setLeadId('');
      }
    }
  }, [isOpen, event, defaultDate]);

  useEffect(() => {
    setColor(EVENT_COLORS[type] || '#386948');
  }, [type]);

  if (!isOpen) return null;

  function formatDateTimeLocal(d: Date) {
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  const handleSubmit = async () => {
    if (!title.trim() || !startTime || !endTime) return;
    setLoading(true);
    try {
      await onSave({
        title,
        description,
        start_time: new Date(startTime).toISOString(),
        end_time: new Date(endTime).toISOString(),
        all_day: allDay,
        type,
        color,
        lead_id: leadId || undefined,
      });
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!event || !onDelete) return;
    setDeleting(true);
    try {
      await onDelete(event.id);
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-surface-container-lowest w-full max-w-[520px] rounded-[24px] shadow-[0_20px_40px_-8px_rgba(27,28,24,0.12)] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-8 py-5 flex justify-between items-center bg-surface-container-low border-b border-outline-variant/20">
          <h2 className="font-headline text-xl text-on-surface">
            {event ? 'Chỉnh sửa sự kiện' : 'Tạo sự kiện mới'}
          </h2>
          <button onClick={onClose} className="text-on-surface-variant hover:text-primary transition-colors p-2 rounded-full hover:bg-surface-container">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-8 space-y-5 max-h-[60vh] overflow-y-auto">
          {/* Title */}
          <div>
            <label className="block font-label text-xs uppercase tracking-wider text-on-surface-variant mb-2 font-medium">
              Tiêu đề <span className="text-primary">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Tên sự kiện..."
              className="w-full bg-surface-container-lowest border-b-2 border-outline-variant focus:border-primary px-0 py-2 text-base font-body text-on-surface outline-none transition-colors"
            />
          </div>

          {/* Type */}
          <div>
            <label className="block font-label text-xs uppercase tracking-wider text-on-surface-variant mb-2 font-medium">Loại</label>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(EVENT_TYPE_LABELS) as EventType[]).map((t) => (
                <button
                  key={t}
                  onClick={() => setType(t)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-body font-medium transition-colors ${
                    type === t
                      ? 'bg-primary/10 text-primary border border-primary/30'
                      : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container border border-transparent'
                  }`}
                >
                  {EVENT_TYPE_LABELS[t]}
                </button>
              ))}
            </div>
          </div>

          {/* All Day */}
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={allDay}
              onChange={(e) => setAllDay(e.target.checked)}
              className="w-4 h-4 rounded border-outline-variant text-primary focus:ring-primary"
            />
            <span className="font-body text-sm text-on-surface">Cả ngày</span>
          </label>

          {/* Start / End */}
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block font-label text-xs uppercase tracking-wider text-on-surface-variant mb-2 font-medium">Bắt đầu</label>
              <input
                type={allDay ? 'date' : 'datetime-local'}
                value={allDay ? startTime.split('T')[0] : startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full bg-surface-container-lowest border-b-2 border-outline-variant focus:border-primary px-0 py-2 font-body text-on-surface outline-none transition-colors"
              />
            </div>
            <div>
              <label className="block font-label text-xs uppercase tracking-wider text-on-surface-variant mb-2 font-medium">Kết thúc</label>
              <input
                type={allDay ? 'date' : 'datetime-local'}
                value={allDay ? endTime.split('T')[0] : endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full bg-surface-container-lowest border-b-2 border-outline-variant focus:border-primary px-0 py-2 font-body text-on-surface outline-none transition-colors"
              />
            </div>
          </div>

          {/* Lead */}
          <div>
            <label className="block font-label text-xs uppercase tracking-wider text-on-surface-variant mb-2 font-medium">Liên kết Lead</label>
            <select
              value={leadId}
              onChange={(e) => setLeadId(e.target.value)}
              className="w-full appearance-none bg-surface-container-lowest border-b-2 border-outline-variant focus:border-primary px-0 py-2 text-base font-body text-on-surface outline-none transition-colors cursor-pointer"
            >
              <option value="">— Không liên kết —</option>
              {leads.map((l) => (
                <option key={l.id} value={l.id}>{l.name}</option>
              ))}
            </select>
          </div>

          {/* Description */}
          <div>
            <label className="block font-label text-xs uppercase tracking-wider text-on-surface-variant mb-2 font-medium">Mô tả</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Chi tiết sự kiện..."
              className="w-full bg-surface-container-lowest border-b-2 border-outline-variant focus:border-primary px-0 py-2 font-body text-on-surface resize-none outline-none transition-colors"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="px-8 py-5 bg-surface-container-low flex justify-between items-center border-t border-outline-variant/20">
          <div>
            {event && onDelete && (
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="px-4 py-2 rounded-lg font-body text-sm font-medium text-error hover:bg-error-container/30 transition-colors"
              >
                {deleting ? 'Đang xóa...' : 'Xóa sự kiện'}
              </button>
            )}
          </div>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="px-5 py-2 rounded-lg font-body text-sm font-medium text-on-surface-variant hover:bg-surface-container transition-colors"
            >
              Hủy
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading || !title.trim()}
              className={`px-6 py-2 rounded-lg font-body text-sm font-medium bg-primary text-on-primary hover:bg-primary/90 shadow-sm transition-all ${loading ? 'opacity-60 cursor-not-allowed' : ''}`}
            >
              {loading ? 'Đang lưu...' : event ? 'Cập nhật' : 'Tạo sự kiện'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
