import { useState, useEffect } from "react";
import { ArrowLeft, CheckCircle2, FileText, MessageSquare, Phone, Plus, Mail, Users, Trash2 } from "lucide-react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { useLeads } from "../hooks/useLeads";
import InteractionModal from "../components/InteractionModal";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import Badge from "../components/ui/Badge";
import LoadingSpinner from "../components/ui/LoadingSpinner";
import type { Lead, Interaction, InteractionType } from "../types";
import { format } from "date-fns";
import { vi } from "date-fns/locale";

const INTERACTION_ICONS: Record<InteractionType, typeof Phone> = {
  call: Phone,
  chat: MessageSquare,
  meeting: Users,
  email: Mail,
};

export default function LeadDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getLeadById, getLeadInteractions, deleteLead } = useLeads({ autoFetch: false });

  const [lead, setLead] = useState<Lead | null>(null);
  const [interactions, setInteractions] = useState<Interaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!id) return;
    loadData();
  }, [id]);

  async function loadData() {
    setLoading(true);
    try {
      const [l, ints] = await Promise.all([
        getLeadById(id!),
        getLeadInteractions(id!),
      ]);
      setLead(l);
      setInteractions(ints);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const handleDelete = async () => {
    if (!id) return;
    setDeleting(true);
    try {
      await deleteLead(id);
      navigate('/leads');
    } catch (err) {
      console.error(err);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingSpinner size="lg" message="Đang tải hồ sơ..." />
      </div>
    );
  }

  if (!lead) {
    return (
      <div className="p-12 text-center">
        <p className="font-headline text-xl text-on-surface-variant">Không tìm thấy lead này.</p>
        <Link to="/leads" className="mt-4 inline-flex items-center gap-2 text-primary font-body text-sm">
          <ArrowLeft className="w-4 h-4" /> Quay lại
        </Link>
      </div>
    );
  }

  const initials = lead.name.split(' ').map(w => w[0]).join('').slice(0, 3).toUpperCase();

  return (
    <>
      <div className="p-6 md:p-12 max-w-5xl mx-auto w-full">
        <header className="flex justify-between items-center mb-10">
          <Link to="/leads" className="flex items-center text-on-surface-variant hover:text-primary transition-colors font-body text-sm font-medium gap-2">
            <ArrowLeft className="w-4 h-4" /> Danh sách Leads
          </Link>
          <div className="flex gap-3">
            <button
              onClick={() => setDeleteOpen(true)}
              className="px-5 py-2 rounded-xl font-body text-sm font-medium text-error border border-error/30 hover:bg-error-container/50 transition-colors"
            >
              <Trash2 className="w-4 h-4 inline mr-1" /> Xóa
            </button>
          </div>
        </header>

        {/* Profile Card & Info grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
          <div className="lg:col-span-1 bg-surface-container-lowest rounded-2xl p-8 flex flex-col items-center text-center shadow-[0_4px_30px_rgba(27,28,24,0.03)] border border-outline-variant/10">
            {lead.avatar_url ? (
              <img src={lead.avatar_url} alt={lead.name} className="w-24 h-24 rounded-full object-cover mb-5" />
            ) : (
              <div className="w-24 h-24 rounded-full bg-surface-container-low border border-outline-variant/20 flex items-center justify-center text-3xl font-headline italic text-primary mb-5 shadow-inner">
                {initials}
              </div>
            )}
            <h2 className="font-headline text-3xl text-on-surface mb-4">{lead.name}</h2>
            <div className="flex gap-2 mb-6 flex-wrap justify-center">
              <Badge status={lead.status} />
              <span className="px-3 py-1 rounded-full bg-surface-container-high text-on-surface-variant text-xs font-label uppercase tracking-wider font-semibold capitalize">{lead.source}</span>
            </div>
            {lead.deal_value > 0 && (
              <p className="font-body text-sm text-tertiary font-medium">
                💰 {lead.deal_value.toLocaleString('vi-VN')} VND
              </p>
            )}
          </div>

          <div className="lg:col-span-2 space-y-6">
            <div className="bg-surface-container-lowest rounded-2xl p-8 shadow-[0_4px_30px_rgba(27,28,24,0.03)] border border-outline-variant/10">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-8">
                <div>
                  <p className="text-xs font-label uppercase tracking-widest text-on-surface-variant mb-1">Phone</p>
                  <p className="font-body text-on-surface font-medium">{lead.phone || '—'}</p>
                </div>
                <div>
                  <p className="text-xs font-label uppercase tracking-widest text-on-surface-variant mb-1">Email</p>
                  <p className="font-body text-on-surface font-medium">{lead.email || '—'}</p>
                </div>
                <div>
                  <p className="text-xs font-label uppercase tracking-widest text-on-surface-variant mb-1">Công ty</p>
                  <p className="font-body text-on-surface font-medium">{lead.company || '—'} {lead.role && `(${lead.role})`}</p>
                </div>
                <div>
                  <p className="text-xs font-label uppercase tracking-widest text-on-surface-variant mb-1">Khu vực</p>
                  <p className="font-body text-on-surface font-medium">{lead.location || '—'}</p>
                </div>
                <div>
                  <p className="text-xs font-label uppercase tracking-widest text-on-surface-variant mb-1">Ngày tạo</p>
                  <p className="font-body text-on-surface font-medium">{format(new Date(lead.created_at), 'dd/MM/yyyy', { locale: vi })}</p>
                </div>
              </div>
            </div>

            {lead.notes && (
              <div className="bg-surface-container-low rounded-2xl p-8 border border-outline-variant/10">
                <h3 className="font-headline text-xl text-on-surface mb-3 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-primary" /> Ghi chú
                </h3>
                <p className="font-headline italic text-on-surface-variant text-lg leading-relaxed border-l-2 border-primary/30 pl-4">
                  "{lead.notes}"
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Timeline */}
        <div className="bg-surface-container-lowest rounded-2xl p-8 shadow-[0_4px_30px_rgba(27,28,24,0.03)] border border-outline-variant/10">
          <div className="flex justify-between items-center mb-8">
            <h3 className="font-headline text-2xl text-on-surface">Lịch sử tương tác</h3>
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 text-primary font-body text-sm font-medium hover:text-primary-container transition-colors"
            >
              <Plus className="w-4 h-4" /> Thêm ghi chú
            </button>
          </div>

          {interactions.length === 0 ? (
            <p className="font-body text-on-surface-variant text-center py-8">Chưa có tương tác nào.</p>
          ) : (
            <div className="relative pl-4 border-l border-outline-variant/30 space-y-10">
              {interactions.map((interaction, idx) => {
                const Icon = INTERACTION_ICONS[interaction.type] || Phone;
                const isLatest = idx === 0;
                return (
                  <div key={interaction.id} className="relative">
                    <div className={`absolute -left-[33px] top-1 w-8 h-8 rounded-full bg-surface-container-lowest border-2 ${isLatest ? 'border-tertiary' : 'border-primary'} flex items-center justify-center ${isLatest ? 'text-tertiary' : 'text-primary'}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="pl-6">
                      <div className="flex items-baseline justify-between mb-1">
                        <h4 className="font-body font-semibold text-on-surface text-base">{interaction.title}</h4>
                        <span className={`font-label text-xs ${isLatest ? 'text-tertiary font-semibold' : 'text-on-surface-variant'} uppercase tracking-wider`}>
                          {format(new Date(interaction.interaction_date), "HH:mm, dd/MM/yyyy", { locale: vi })}
                        </span>
                      </div>
                      {interaction.content && (
                        <div className={`bg-surface-container-low rounded-xl p-4 mt-2 ${isLatest ? 'border border-tertiary/20' : ''}`}>
                          <p className="font-body text-sm text-on-surface-variant leading-relaxed">{interaction.content}</p>
                        </div>
                      )}
                      {interaction.duration_minutes && (
                        <p className="font-label text-xs text-on-surface-variant mt-2">⏱ {interaction.duration_minutes} phút</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <InteractionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        leadId={id!}
        onSaved={() => { setIsModalOpen(false); loadData(); }}
      />

      <ConfirmDialog
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        title="Xóa Lead"
        message={`Bạn có chắc muốn xóa "${lead.name}"? Tất cả tương tác liên quan cũng sẽ bị xóa.`}
        confirmLabel="Xóa"
        variant="danger"
        loading={deleting}
      />
    </>
  );
}
