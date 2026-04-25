import { useState } from "react";
import { Phone, MessageSquare, Users, Mail, X } from "lucide-react";
import { useLeads } from "../hooks/useLeads";
import type { InteractionType } from "../types";

interface InteractionModalProps {
  isOpen: boolean;
  onClose: () => void;
  leadId: string;
  onSaved?: () => void;
}

const TYPES: { key: InteractionType; label: string; icon: typeof Phone }[] = [
  { key: 'call', label: 'Call', icon: Phone },
  { key: 'chat', label: 'Chat', icon: MessageSquare },
  { key: 'meeting', label: 'Meeting', icon: Users },
  { key: 'email', label: 'Email', icon: Mail },
];

export default function InteractionModal({ isOpen, onClose, leadId, onSaved }: InteractionModalProps) {
  const { createInteraction } = useLeads({ autoFetch: false });

  const [type, setType] = useState<InteractionType>('call');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [duration, setDuration] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    if (!title.trim()) return;
    setLoading(true);
    try {
      await createInteraction({
        lead_id: leadId,
        type,
        title,
        content,
        interaction_date: new Date(date).toISOString(),
        duration_minutes: duration ? parseInt(duration) : undefined,
      });
      // Reset form
      setTitle('');
      setContent('');
      setDuration('');
      onSaved?.();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div className="bg-surface-container-lowest w-full max-w-[480px] rounded-[32px] shadow-[0_20px_40px_-8px_rgba(27,28,24,0.1)] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-8 py-6 flex justify-between items-center bg-surface-container-low">
          <h2 className="font-headline text-2xl text-on-surface">Thêm Ghi Chú Tương Tác</h2>
          <button
            onClick={onClose}
            className="text-on-surface-variant hover:text-primary transition-colors p-2 rounded-full hover:bg-surface-container"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-8 space-y-6">
          <div>
            <label className="block font-body text-sm font-medium text-on-surface-variant mb-4">Loại tương tác</label>
            <div className="grid grid-cols-4 gap-3">
              {TYPES.map((t) => (
                <button
                  key={t.key}
                  onClick={() => setType(t.key)}
                  className={`py-3 px-2 rounded-2xl border flex flex-col items-center gap-1.5 transition-colors ${
                    type === t.key
                      ? 'border-primary bg-primary/5 text-primary shadow-sm'
                      : 'border-outline-variant text-on-surface-variant hover:bg-surface-container-low'
                  }`}
                >
                  <t.icon className="w-5 h-5" />
                  <span className="font-body text-xs font-medium">{t.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block font-body text-sm font-medium text-on-surface-variant mb-2">Tiêu đề</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ví dụ: Cuộc gọi tư vấn lần 1"
              className="w-full bg-surface-container-lowest border-0 border-b-2 border-outline-variant focus:border-primary focus:ring-0 px-0 py-2 font-body text-on-surface placeholder:text-on-surface-variant/50 transition-colors outline-none"
            />
          </div>

          <div>
            <label className="block font-body text-sm font-medium text-on-surface-variant mb-2">Nội dung</label>
            <textarea
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Nhập nội dung chi tiết..."
              className="w-full bg-surface-container-lowest border-0 border-b-2 border-outline-variant focus:border-primary focus:ring-0 px-0 py-2 font-body text-on-surface resize-none transition-colors outline-none"
            ></textarea>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block font-body text-sm font-medium text-on-surface-variant mb-2">Ngày thực hiện</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-surface-container-lowest border-0 border-b-2 border-outline-variant focus:border-primary focus:ring-0 px-0 py-2 font-body text-on-surface transition-colors outline-none"
              />
            </div>
            <div>
              <label className="block font-body text-sm font-medium text-on-surface-variant mb-2">Thời lượng (phút)</label>
              <input
                type="number"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="30"
                className="w-full bg-surface-container-lowest border-0 border-b-2 border-outline-variant focus:border-primary focus:ring-0 px-0 py-2 font-body text-on-surface transition-colors outline-none"
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-8 py-6 bg-surface-container-low flex justify-end gap-4 mt-2 border-t border-surface-container">
          <button
            onClick={onClose}
            disabled={loading}
            className="px-6 py-2.5 rounded-full font-body font-medium text-on-surface-variant border-2 border-outline-variant hover:bg-surface-container transition-colors"
          >
            Hủy
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading || !title.trim()}
            className={`px-8 py-2.5 rounded-full font-body font-medium bg-gradient-to-br from-primary to-primary-container text-on-primary hover:opacity-90 shadow-sm transition-opacity ${loading ? 'opacity-60 cursor-not-allowed' : ''}`}
          >
            {loading ? 'Đang lưu...' : 'Lưu ghi chú'}
          </button>
        </div>
      </div>
    </div>
  );
}
