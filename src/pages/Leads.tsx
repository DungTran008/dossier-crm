import { useState } from "react";
import { ChevronLeft, ChevronRight, Edit, Eye, Plus, Search, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useLeads } from "../hooks/useLeads";
import Badge from "../components/ui/Badge";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import LoadingSpinner from "../components/ui/LoadingSpinner";
import type { LeadStatus, LeadSource } from "../types";
import { format } from "date-fns";
import { vi } from "date-fns/locale";

export default function Leads() {
  const {
    leads, loading, totalCount, totalPages, page,
    setPage, searchQuery, setSearchQuery,
    statusFilter, setStatusFilter,
    fetchLeads, deleteLead,
  } = useLeads({ pageSize: 10 });

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleSearch = (val: string) => {
    setSearchQuery(val);
    // Debounced fetch is handled by the hook's useEffect
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await deleteLead(deleteId);
    } catch (err) {
      console.error(err);
    } finally {
      setDeleting(false);
      setDeleteId(null);
    }
  };

  // Trigger fetch when filters change
  const handleStatusChange = (val: string) => {
    setStatusFilter(val as LeadStatus | '');
  };

  return (
    <div className="p-6 md:p-8 lg:p-10 max-w-7xl mx-auto w-full flex flex-col gap-8">
      {/* Header + Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="font-headline text-3xl text-on-surface">Leads</h1>
        <div className="flex items-center gap-4">
          <div className="relative flex-1 md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant w-5 h-5" />
            <input
              type="text"
              placeholder="Tìm kiếm lead..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full bg-surface-container-lowest border-b-2 border-outline-variant focus:border-primary px-10 py-3 text-sm font-body text-on-surface placeholder:text-on-surface-variant transition-all outline-none rounded-t-lg"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => handleStatusChange(e.target.value)}
            className="appearance-none bg-surface-container-lowest border-b-2 border-outline-variant focus:border-primary px-4 py-3 pr-10 text-sm font-body text-on-surface transition-all outline-none rounded-t-lg cursor-pointer"
          >
            <option value="">Tất cả</option>
            <option value="new">Mới</option>
            <option value="contacted">Đã liên hệ</option>
            <option value="consulting">Đang tư vấn</option>
            <option value="qualified">Đủ điều kiện</option>
            <option value="purchased">Đã mua</option>
            <option value="lost">Từ chối</option>
          </select>
          <Link
            to="/leads/add"
            className="flex items-center justify-center gap-2 bg-gradient-to-br from-primary to-primary-container text-on-primary py-3 px-5 rounded-lg shadow-sm font-medium text-sm hover:shadow-md transition-all"
          >
            <Plus className="w-4 h-4" /> Thêm Lead
          </Link>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <LoadingSpinner size="lg" message="Đang tải danh sách..." />
      ) : (
        <div className="bg-surface-container-lowest rounded-xl shadow-[0_8px_30px_rgb(27,28,24,0.04)] overflow-hidden border border-outline-variant/30 flex flex-col">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="border-b border-surface-container-high bg-surface-container/30">
                  <th className="py-4 px-6 font-label text-xs uppercase tracking-wider text-on-surface-variant font-semibold">Tên & Vai trò</th>
                  <th className="py-4 px-6 font-label text-xs uppercase tracking-wider text-on-surface-variant font-semibold">Liên hệ</th>
                  <th className="py-4 px-6 font-label text-xs uppercase tracking-wider text-on-surface-variant font-semibold">Trạng thái</th>
                  <th className="py-4 px-6 font-label text-xs uppercase tracking-wider text-on-surface-variant font-semibold">Nguồn</th>
                  <th className="py-4 px-6 font-label text-xs uppercase tracking-wider text-on-surface-variant font-semibold">Ngày tạo</th>
                  <th className="py-4 px-6 font-label text-xs uppercase tracking-wider text-on-surface-variant font-semibold text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container-low font-body text-sm">
                {leads.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-on-surface-variant">
                      Không tìm thấy lead nào.
                    </td>
                  </tr>
                ) : (
                  leads.map((lead) => (
                    <tr key={lead.id} className="hover:bg-surface-container-low/50 transition-colors group">
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          {lead.avatar_url ? (
                            <img src={lead.avatar_url} alt={lead.name} className="w-10 h-10 rounded-full object-cover bg-surface-container" />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center font-medium text-on-surface-variant">
                              {lead.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          <div>
                            <p className="font-medium text-on-surface group-hover:text-primary transition-colors">{lead.name}</p>
                            {lead.company && <p className="text-xs text-on-surface-variant">{lead.role ? `${lead.role}, ` : ''}{lead.company}</p>}
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-on-surface-variant">
                        <p>{lead.phone || '—'}</p>
                        {lead.email && <p className="text-xs opacity-80 mt-0.5">{lead.email}</p>}
                      </td>
                      <td className="py-4 px-6">
                        <Badge status={lead.status} />
                      </td>
                      <td className="py-4 px-6 text-on-surface-variant capitalize">{lead.source}</td>
                      <td className="py-4 px-6 text-on-surface-variant">
                        {format(new Date(lead.created_at), 'dd/MM/yyyy', { locale: vi })}
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Link to={`/leads/${lead.id}`} className="p-1.5 text-on-surface-variant hover:text-primary hover:bg-surface-container rounded-md transition-colors">
                            <Eye className="w-5 h-5" />
                          </Link>
                          <button
                            onClick={() => setDeleteId(lead.id)}
                            className="p-1.5 text-on-surface-variant hover:text-error hover:bg-error-container/30 rounded-md transition-colors"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="px-6 py-4 border-t border-surface-container-high flex flex-col sm:flex-row items-center justify-between gap-4 bg-surface-container-lowest/50">
            <p className="text-sm text-on-surface-variant font-body">
              Hiển thị <span className="font-medium text-on-surface">{page * 10 + 1}–{Math.min((page + 1) * 10, totalCount)}</span> / <span className="font-medium text-on-surface">{totalCount}</span> kết quả
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage(page - 1)}
                disabled={page === 0}
                className="px-3 py-1.5 text-sm font-medium text-on-surface-variant bg-surface-container-low hover:bg-surface-container rounded-md transition-colors flex items-center gap-1 disabled:opacity-50"
              >
                <ChevronLeft className="w-4 h-4" /> Trước
              </button>
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => (
                  <button
                    key={i}
                    onClick={() => setPage(i)}
                    className={`w-8 h-8 flex items-center justify-center rounded-md text-sm font-medium transition-colors ${
                      page === i ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:bg-surface-container-low'
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
              <button
                onClick={() => setPage(page + 1)}
                disabled={page >= totalPages - 1}
                className="px-3 py-1.5 text-sm font-medium text-on-surface-variant bg-surface-container-low hover:bg-surface-container rounded-md transition-colors flex items-center gap-1 disabled:opacity-50"
              >
                Sau <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Xóa Lead"
        message="Bạn có chắc chắn muốn xóa lead này? Hành động này không thể hoàn tác."
        confirmLabel="Xóa"
        variant="danger"
        loading={deleting}
      />
    </div>
  );
}
