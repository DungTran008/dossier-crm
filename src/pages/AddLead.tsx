import React, { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useLeads } from "../hooks/useLeads";
import type { LeadSource, LeadStatus } from "../types";

export default function AddLead() {
  const navigate = useNavigate();
  const { createLead } = useLeads({ autoFetch: false });

  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    company: '',
    role: '',
    source: 'direct' as LeadSource,
    status: 'new' as LeadStatus,
    notes: '',
    location: '',
    deal_value: 0,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setForm((prev) => ({ ...prev, [id]: id === 'deal_value' ? Number(value) : value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError('Vui lòng nhập tên khách hàng.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await createLead(form);
      navigate('/leads');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Không thể tạo lead');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 lg:p-12">
      <div className="max-w-[600px] mx-auto w-full">
        {/* Breadcrumb & Header */}
        <div className="mb-10">
          <Link to="/leads" className="inline-flex items-center gap-2 text-on-surface-variant hover:text-primary transition-colors mb-6 group font-label text-sm">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Leads / Thêm khách hàng mới
          </Link>
          <h2 className="font-headline text-[2.5rem] leading-tight text-on-surface font-semibold mb-3 tracking-tight">
            Thêm khách hàng mới
          </h2>
          <p className="font-headline italic text-on-surface-variant text-lg">
            Vui lòng nhập đầy đủ thông tin để tạo hồ sơ khách hàng mới.
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 p-4 bg-error-container/30 border border-error/20 rounded-xl text-error font-body text-sm">
            {error}
          </div>
        )}

        {/* The Form Card */}
        <div className="bg-surface-container-lowest rounded-[16px] shadow-[0_8px_30px_rgba(27,28,24,0.04)] p-8 lg:p-10 border border-outline-variant/20">
          <form className="space-y-8" onSubmit={handleSubmit}>
            {/* Name */}
            <div>
              <label htmlFor="name" className="block font-label text-xs uppercase tracking-[0.05em] text-on-surface-variant mb-2 font-medium">
                Tên khách hàng <span className="text-primary">*</span>
              </label>
              <input
                type="text"
                id="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Nguyễn Văn A"
                className="w-full bg-surface-container-lowest border-b-2 border-outline-variant focus:border-primary border-t-0 border-l-0 border-r-0 focus:ring-0 px-0 py-3 text-base text-on-surface placeholder-on-surface-variant/50 transition-colors font-body outline-none"
              />
            </div>

            {/* Phone & Email */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <label htmlFor="phone" className="block font-label text-xs uppercase tracking-[0.05em] text-on-surface-variant mb-2 font-medium">
                  SĐT <span className="text-primary">*</span>
                </label>
                <input
                  type="tel"
                  id="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="0901234567"
                  className="w-full bg-surface-container-lowest border-b-2 border-outline-variant focus:border-primary border-t-0 border-l-0 border-r-0 focus:ring-0 px-0 py-3 text-base text-on-surface placeholder-on-surface-variant/50 transition-colors font-body outline-none"
                />
              </div>
              <div>
                <label htmlFor="email" className="block font-label text-xs uppercase tracking-[0.05em] text-on-surface-variant mb-2 font-medium">
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="email@example.com"
                  className="w-full bg-surface-container-lowest border-b-2 border-outline-variant focus:border-primary border-t-0 border-l-0 border-r-0 focus:ring-0 px-0 py-3 text-base text-on-surface placeholder-on-surface-variant/50 transition-colors font-body outline-none"
                />
              </div>
            </div>

            {/* Company & Role */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <label htmlFor="company" className="block font-label text-xs uppercase tracking-[0.05em] text-on-surface-variant mb-2 font-medium">
                  Công ty
                </label>
                <input
                  type="text"
                  id="company"
                  value={form.company}
                  onChange={handleChange}
                  placeholder="Tên công ty"
                  className="w-full bg-surface-container-lowest border-b-2 border-outline-variant focus:border-primary border-t-0 border-l-0 border-r-0 focus:ring-0 px-0 py-3 text-base text-on-surface placeholder-on-surface-variant/50 transition-colors font-body outline-none"
                />
              </div>
              <div>
                <label htmlFor="role" className="block font-label text-xs uppercase tracking-[0.05em] text-on-surface-variant mb-2 font-medium">
                  Chức vụ
                </label>
                <input
                  type="text"
                  id="role"
                  value={form.role}
                  onChange={handleChange}
                  placeholder="CEO, Manager..."
                  className="w-full bg-surface-container-lowest border-b-2 border-outline-variant focus:border-primary border-t-0 border-l-0 border-r-0 focus:ring-0 px-0 py-3 text-base text-on-surface placeholder-on-surface-variant/50 transition-colors font-body outline-none"
                />
              </div>
            </div>

            {/* Source & Status */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <label htmlFor="source" className="block font-label text-xs uppercase tracking-[0.05em] text-on-surface-variant mb-2 font-medium">
                  Nguồn
                </label>
                <select id="source" value={form.source} onChange={handleChange} className="w-full appearance-none bg-surface-container-lowest border-b-2 border-outline-variant focus:border-primary border-t-0 border-l-0 border-r-0 focus:ring-0 px-0 py-3 text-base text-on-surface transition-colors font-body pr-8 cursor-pointer outline-none">
                  <option value="direct">Direct</option>
                  <option value="website">Website</option>
                  <option value="referral">Referral</option>
                  <option value="social">Social Media</option>
                  <option value="facebook">Facebook</option>
                </select>
              </div>
              <div>
                <label htmlFor="status" className="block font-label text-xs uppercase tracking-[0.05em] text-on-surface-variant mb-2 font-medium">
                  Trạng thái
                </label>
                <select id="status" value={form.status} onChange={handleChange} className="w-full appearance-none bg-surface-container-lowest border-b-2 border-outline-variant focus:border-primary border-t-0 border-l-0 border-r-0 focus:ring-0 px-0 py-3 text-base text-on-surface transition-colors font-body pr-8 cursor-pointer outline-none">
                  <option value="new">Mới</option>
                  <option value="contacted">Đã liên hệ</option>
                  <option value="consulting">Đang tư vấn</option>
                  <option value="qualified">Đủ điều kiện</option>
                  <option value="purchased">Đã mua</option>
                  <option value="lost">Từ chối</option>
                </select>
              </div>
            </div>

            {/* Deal Value & Location */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <label htmlFor="deal_value" className="block font-label text-xs uppercase tracking-[0.05em] text-on-surface-variant mb-2 font-medium">
                  Giá trị (VND)
                </label>
                <input
                  type="number"
                  id="deal_value"
                  value={form.deal_value || ''}
                  onChange={handleChange}
                  placeholder="0"
                  className="w-full bg-surface-container-lowest border-b-2 border-outline-variant focus:border-primary border-t-0 border-l-0 border-r-0 focus:ring-0 px-0 py-3 text-base text-on-surface placeholder-on-surface-variant/50 transition-colors font-body outline-none"
                />
              </div>
              <div>
                <label htmlFor="location" className="block font-label text-xs uppercase tracking-[0.05em] text-on-surface-variant mb-2 font-medium">
                  Khu vực
                </label>
                <input
                  type="text"
                  id="location"
                  value={form.location}
                  onChange={handleChange}
                  placeholder="TP. Hồ Chí Minh"
                  className="w-full bg-surface-container-lowest border-b-2 border-outline-variant focus:border-primary border-t-0 border-l-0 border-r-0 focus:ring-0 px-0 py-3 text-base text-on-surface placeholder-on-surface-variant/50 transition-colors font-body outline-none"
                />
              </div>
            </div>

            {/* Notes */}
            <div>
              <label htmlFor="notes" className="block font-label text-xs uppercase tracking-[0.05em] text-on-surface-variant mb-2 font-medium">
                Ghi chú
              </label>
              <textarea
                id="notes"
                rows={4}
                value={form.notes}
                onChange={handleChange}
                placeholder="Nhập thông tin thêm về khách hàng..."
                className="w-full bg-surface-container-lowest border-b-2 border-outline-variant focus:border-primary border-t-0 border-l-0 border-r-0 focus:ring-0 px-0 py-3 text-base text-on-surface placeholder-on-surface-variant/50 transition-colors font-body resize-y outline-none"
              ></textarea>
            </div>

            {/* Actions */}
            <div className="pt-8 mt-4 flex items-center justify-end gap-4 border-t border-outline-variant/20">
              <Link to="/leads" className="px-6 py-2.5 font-body font-medium text-primary hover:bg-surface-container-low transition-colors rounded-md">
                Hủy
              </Link>
              <button
                type="submit"
                disabled={loading}
                className={`px-6 py-2.5 font-body font-medium text-on-primary bg-gradient-to-br from-[#386948] to-[#4a7d5a] rounded-md shadow-sm hover:shadow-md transition-all ${loading ? 'opacity-60 cursor-not-allowed' : ''}`}
              >
                {loading ? 'Đang lưu...' : 'Lưu khách hàng'}
              </button>
            </div>
          </form>
        </div>
        <div className="h-20"></div>
      </div>
    </div>
  );
}
