import { useEffect, useState } from "react";
import { ArrowRight, TrendingDown, TrendingUp, Calendar } from "lucide-react";
import { Link } from "react-router-dom";
import { useLeads } from "../hooks/useLeads";
import { useEvents } from "../hooks/useEvents";
import { useAuthContext } from "../contexts/AuthContext";
import type { Lead, CalendarEvent } from "../types";
import Badge from "../components/ui/Badge";
import LoadingSpinner from "../components/ui/LoadingSpinner";
import { format } from "date-fns";
import { vi } from "date-fns/locale";

export default function Dashboard() {
  const { user } = useAuthContext();
  const { getLeadStats, getTodayLeads } = useLeads({ autoFetch: false });
  const { getUpcomingEvents } = useEvents({ autoFetch: false });

  const [stats, setStats] = useState({ new: 0, consulting: 0, purchased: 0, lost: 0, totalRevenue: 0 });
  const [todayLeads, setTodayLeads] = useState<Lead[]>([]);
  const [upcomingEvents, setUpcomingEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      setLoading(true);
      try {
        const [s, tl, ue] = await Promise.all([
          getLeadStats(),
          getTodayLeads(),
          getUpcomingEvents(5),
        ]);
        setStats(s);
        setTodayLeads(tl);
        setUpcomingEvents(ue);
      } catch (err) {
        console.error('Dashboard load error:', err);
      } finally {
        setLoading(false);
      }
    }
    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingSpinner size="lg" message="Đang tải dashboard..." />
      </div>
    );
  }

  const statCards = [
    {
      icon: 'fiber_new',
      label: 'Mới',
      value: stats.new,
      trend: <><TrendingUp className="w-3.5 h-3.5 text-tertiary" /><span className="text-tertiary font-medium">Lead mới</span></>,
      bg: 'bg-primary-fixed-dim/20',
      glow: 'bg-primary-fixed-dim/20',
      glowHover: 'group-hover:bg-primary-fixed-dim/30',
      iconBg: 'bg-primary-fixed-dim/30',
      iconColor: 'text-primary-container',
    },
    {
      icon: 'support_agent',
      label: 'Đang tư vấn',
      value: stats.consulting,
      trend: <><TrendingUp className="w-3.5 h-3.5 text-tertiary" /><span className="text-tertiary font-medium">Đang xử lý</span></>,
      bg: 'bg-tertiary/10',
      glow: 'bg-tertiary/10',
      glowHover: 'group-hover:bg-tertiary/20',
      iconBg: 'bg-tertiary-fixed-dim/30',
      iconColor: 'text-tertiary',
    },
    {
      icon: 'shopping_cart_checkout',
      label: 'Đã mua',
      value: stats.purchased,
      trend: <span className="text-on-surface-variant">Tổng chuyển đổi</span>,
      bg: 'bg-tertiary-container/20',
      glow: 'bg-tertiary-container/20',
      glowHover: 'group-hover:bg-tertiary-container/30',
      iconBg: 'bg-tertiary-container/30',
      iconColor: 'text-tertiary',
    },
    {
      icon: 'cancel',
      label: 'Từ chối',
      value: stats.lost,
      trend: <><TrendingDown className="w-3.5 h-3.5 text-tertiary" /><span className="text-tertiary font-medium">Cần cải thiện</span></>,
      bg: 'bg-error-container/40',
      glow: 'bg-error-container/40',
      glowHover: 'group-hover:bg-error-container/60',
      iconBg: 'bg-error-container',
      iconColor: 'text-error',
    },
  ];

  return (
    <div className="px-4 md:px-12 py-8 lg:py-12 relative z-0">
      <div className="max-w-7xl mx-auto flex flex-col gap-12">
        {/* Welcome Section */}
        <section className="flex flex-col gap-2">
          <h2 className="font-headline text-4xl md:text-5xl text-on-surface tracking-tight">Xin chào{user?.email ? `, ${user.email}` : '!'}</h2>
          <p className="font-body text-on-surface-variant text-lg">
            Hôm nay bạn có <span className="font-semibold text-primary">{todayLeads.length} lead mới</span> cần xử lý.
          </p>
        </section>

        {/* Stat Cards */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((card) => (
            <div key={card.label} className="bg-surface-container-lowest rounded-xl p-6 flex flex-col gap-4 shadow-[0_4px_24px_rgba(27,28,24,0.02)] border border-outline-variant/10 relative overflow-hidden group hover:shadow-[0_8px_32px_rgba(27,28,24,0.04)] transition-all">
              <div className={`absolute -right-4 -top-4 w-24 h-24 ${card.glow} rounded-full blur-2xl ${card.glowHover} transition-all`}></div>
              <div className="flex justify-between items-start z-10">
                <span className={`material-symbols-outlined ${card.iconColor} ${card.iconBg} p-2 rounded-lg`}>{card.icon}</span>
                <span className="font-label text-xs uppercase tracking-wider text-on-surface-variant font-medium">{card.label}</span>
              </div>
              <div className="z-10 mt-2">
                <div className="font-headline text-4xl text-on-surface">{card.value}</div>
                <div className="font-body text-sm text-on-surface-variant mt-1 flex items-center gap-1">
                  {card.trend}
                </div>
              </div>
            </div>
          ))}
        </section>

        {/* Two-column layout: Leads + Upcoming Events */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Leads */}
          <section className="lg:col-span-2 flex flex-col gap-6">
            <div className="flex justify-between items-end">
              <h3 className="font-headline text-2xl text-on-surface">Leads mới hôm nay</h3>
              <Link to="/leads" className="font-body text-sm font-medium text-primary hover:text-primary-container transition-colors flex items-center gap-1">
                Xem tất cả <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="bg-surface-container-lowest rounded-2xl shadow-[0_8px_32px_rgba(27,28,24,0.03)] border border-outline-variant/10 overflow-hidden">
              {todayLeads.length === 0 ? (
                <div className="p-8 text-center">
                  <p className="font-body text-on-surface-variant">Chưa có lead mới hôm nay.</p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-12 gap-4 p-6 bg-surface-container-low/50 font-label text-xs uppercase tracking-wider text-on-surface-variant font-semibold">
                    <div className="col-span-5 md:col-span-4">Tên Khách Hàng</div>
                    <div className="col-span-4 md:col-span-3">Số Điện Thoại</div>
                    <div className="col-span-3 md:col-span-3 text-center md:text-left">Trạng Thái</div>
                    <div className="hidden md:block col-span-2 text-right">Ngày Tạo</div>
                  </div>
                  <div className="flex flex-col">
                    {todayLeads.slice(0, 5).map((lead) => (
                      <Link
                        key={lead.id}
                        to={`/leads/${lead.id}`}
                        className="grid grid-cols-12 gap-4 p-6 items-center hover:bg-surface-container-low/30 transition-colors group cursor-pointer border-t border-surface-container-low"
                      >
                        <div className="col-span-5 md:col-span-4 flex items-center gap-4">
                          {lead.avatar_url ? (
                            <img src={lead.avatar_url} alt={lead.name} className="w-10 h-10 rounded-full object-cover" />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center font-medium text-on-surface-variant">
                              {lead.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          <span className="font-headline text-lg text-on-surface group-hover:text-primary transition-colors">{lead.name}</span>
                        </div>
                        <div className="col-span-4 md:col-span-3 font-body text-sm text-on-surface-variant flex items-center">
                          {lead.phone || '—'}
                        </div>
                        <div className="col-span-3 md:col-span-3 flex justify-center md:justify-start">
                          <Badge status={lead.status} />
                        </div>
                        <div className="hidden md:flex col-span-2 font-body text-sm text-on-surface-variant justify-end">
                          {format(new Date(lead.created_at), 'HH:mm', { locale: vi })}
                        </div>
                      </Link>
                    ))}
                  </div>
                </>
              )}
            </div>
          </section>

          {/* Upcoming Events */}
          <section className="flex flex-col gap-6">
            <div className="flex justify-between items-end">
              <h3 className="font-headline text-2xl text-on-surface">Sự kiện sắp tới</h3>
              <Link to="/calendar" className="font-body text-sm font-medium text-primary hover:text-primary-container transition-colors flex items-center gap-1">
                Lịch <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="bg-surface-container-lowest rounded-2xl shadow-[0_8px_32px_rgba(27,28,24,0.03)] border border-outline-variant/10 overflow-hidden">
              {upcomingEvents.length === 0 ? (
                <div className="p-8 text-center">
                  <Calendar className="w-10 h-10 text-on-surface-variant/30 mx-auto mb-3" />
                  <p className="font-body text-on-surface-variant text-sm">Không có sự kiện sắp tới.</p>
                </div>
              ) : (
                <div className="divide-y divide-surface-container-low">
                  {upcomingEvents.map((event) => (
                    <Link key={event.id} to="/calendar" className="p-5 flex gap-4 hover:bg-surface-container-low/30 transition-colors group">
                      <div className="w-1 rounded-full shrink-0" style={{ backgroundColor: event.color || '#386948' }} />
                      <div className="flex-1 min-w-0">
                        <p className="font-body text-sm font-medium text-on-surface group-hover:text-primary transition-colors truncate">{event.title}</p>
                        <p className="font-body text-xs text-on-surface-variant mt-1">
                          {format(new Date(event.start_time), "dd/MM · HH:mm", { locale: vi })}
                        </p>
                        {event.lead && (
                          <p className="font-label text-xs text-tertiary mt-1 truncate">
                            👤 {(event.lead as any).name}
                          </p>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
