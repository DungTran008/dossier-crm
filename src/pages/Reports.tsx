import { useState, useEffect } from 'react';
import { TrendingUp, Users, DollarSign, Target } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { exportToPDF, exportToExcel } from '../lib/export';
import PipelineChart from '../components/reports/PipelineChart';
import SourceChart from '../components/reports/SourceChart';
import RevenueChart from '../components/reports/RevenueChart';
import PerformanceTable from '../components/reports/PerformanceTable';
import ExportButton from '../components/reports/ExportButton';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import type { PipelineStat, SourceStat, RevenueStat, PerformanceStat, Lead } from '../types';
import { LEAD_STATUS_LABELS, LEAD_SOURCE_LABELS } from '../types';
import type { LeadStatus, LeadSource } from '../types';
import { format, subDays, eachDayOfInterval } from 'date-fns';
import { vi } from 'date-fns/locale';

type TimeRange = '7d' | '30d' | '90d' | 'all';

export default function Reports() {
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<TimeRange>('30d');
  const [allLeads, setAllLeads] = useState<Lead[]>([]);
  const [pipelineData, setPipelineData] = useState<PipelineStat[]>([]);
  const [sourceData, setSourceData] = useState<SourceStat[]>([]);
  const [revenueData, setRevenueData] = useState<RevenueStat[]>([]);
  const [performanceData, setPerformanceData] = useState<PerformanceStat[]>([]);

  // Summary stats
  const [totalLeads, setTotalLeads] = useState(0);
  const [conversionRate, setConversionRate] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [avgDealValue, setAvgDealValue] = useState(0);

  useEffect(() => {
    loadReports();
  }, [timeRange]);

  async function loadReports() {
    setLoading(true);
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    try {
      // Calculate date range
      const now = new Date();
      let fromDate: Date | null = null;
      if (timeRange === '7d') fromDate = subDays(now, 7);
      else if (timeRange === '30d') fromDate = subDays(now, 30);
      else if (timeRange === '90d') fromDate = subDays(now, 90);

      // Fetch leads
      let query = supabase.from('leads').select('*');
      if (fromDate) query = query.gte('created_at', fromDate.toISOString());
      const { data: leads } = await query;
      const leadsList = leads || [];
      setAllLeads(leadsList);

      // Summary
      setTotalLeads(leadsList.length);
      const purchased = leadsList.filter((l) => l.status === 'purchased');
      setConversionRate(leadsList.length > 0 ? (purchased.length / leadsList.length) * 100 : 0);
      const revenue = purchased.reduce((sum, l) => sum + (l.deal_value || 0), 0);
      setTotalRevenue(revenue);
      setAvgDealValue(purchased.length > 0 ? revenue / purchased.length : 0);

      // Pipeline
      const statusOrder: LeadStatus[] = ['new', 'contacted', 'consulting', 'qualified', 'purchased', 'lost'];
      const pipeline: PipelineStat[] = statusOrder.map((s) => ({
        status: s,
        label: LEAD_STATUS_LABELS[s],
        count: leadsList.filter((l) => l.status === s).length,
        value: leadsList.filter((l) => l.status === s).reduce((sum, l) => sum + (l.deal_value || 0), 0),
      }));
      setPipelineData(pipeline);

      // Source
      const sources: LeadSource[] = ['website', 'referral', 'social', 'direct', 'facebook'];
      const sourceStats: SourceStat[] = sources
        .map((s) => ({
          source: s,
          label: LEAD_SOURCE_LABELS[s],
          count: leadsList.filter((l) => l.source === s).length,
        }))
        .filter((s) => s.count > 0);
      setSourceData(sourceStats);

      // Revenue over time
      const days = fromDate
        ? eachDayOfInterval({ start: fromDate, end: now })
        : eachDayOfInterval({ start: subDays(now, 30), end: now });

      const revenueByDay: RevenueStat[] = days.map((day) => {
        const dayStr = format(day, 'yyyy-MM-dd');
        const dayLeads = leadsList.filter(
          (l) => l.status === 'purchased' && format(new Date(l.created_at), 'yyyy-MM-dd') === dayStr
        );
        return {
          date: format(day, 'dd/MM', { locale: vi }),
          revenue: dayLeads.reduce((sum, l) => sum + (l.deal_value || 0), 0),
          deals: dayLeads.length,
        };
      });
      setRevenueData(revenueByDay);

      // Performance (group by assigned_to)
      const byUser = new Map<string, Lead[]>();
      leadsList.forEach((l) => {
        const key = l.assigned_to || 'unassigned';
        if (!byUser.has(key)) byUser.set(key, []);
        byUser.get(key)!.push(l);
      });

      // Fetch profiles
      const userIds = Array.from(byUser.keys()).filter((k) => k !== 'unassigned');
      let profiles: Record<string, { full_name: string; avatar_url?: string }> = {};
      if (userIds.length > 0) {
        const { data: profilesData } = await supabase
          .from('profiles')
          .select('id, full_name, avatar_url')
          .in('id', userIds);
        profilesData?.forEach((p) => {
          profiles[p.id] = { full_name: p.full_name || 'Unnamed', avatar_url: p.avatar_url };
        });
      }

      const perf: PerformanceStat[] = Array.from(byUser.entries()).map(([userId, userLeads]) => {
        const converted = userLeads.filter((l) => l.status === 'purchased').length;
        return {
          user_id: userId,
          name: userId === 'unassigned' ? 'Chưa phân công' : (profiles[userId]?.full_name || userId.slice(0, 8)),
          avatar_url: profiles[userId]?.avatar_url,
          total_leads: userLeads.length,
          converted,
          conversion_rate: userLeads.length > 0 ? (converted / userLeads.length) * 100 : 0,
          revenue: userLeads.filter((l) => l.status === 'purchased').reduce((sum, l) => sum + (l.deal_value || 0), 0),
        };
      }).sort((a, b) => b.revenue - a.revenue);
      setPerformanceData(perf);
    } catch (err) {
      console.error('Reports load error:', err);
    } finally {
      setLoading(false);
    }
  }

  const handleExportPDF = () => {
    const columns = [
      { header: 'Tên', key: 'name' },
      { header: 'SĐT', key: 'phone' },
      { header: 'Email', key: 'email' },
      { header: 'Nguồn', key: 'source' },
      { header: 'Trạng thái', key: 'status' },
      { header: 'Giá trị (VND)', key: 'deal_value' },
      { header: 'Ngày tạo', key: 'created_at' },
    ];
    const data = allLeads.map((l) => ({
      ...l,
      status: LEAD_STATUS_LABELS[l.status] || l.status,
      source: LEAD_SOURCE_LABELS[l.source] || l.source,
      deal_value: l.deal_value?.toLocaleString('vi-VN') || '0',
      created_at: format(new Date(l.created_at), 'dd/MM/yyyy'),
    }));
    exportToPDF(data, columns, `Báo cáo CRM - ${timeRange}`, `crm_report_${timeRange}.pdf`);
  };

  const handleExportExcel = () => {
    const columns = [
      { header: 'Tên', key: 'name' },
      { header: 'SĐT', key: 'phone' },
      { header: 'Email', key: 'email' },
      { header: 'Nguồn', key: 'source' },
      { header: 'Trạng thái', key: 'status' },
      { header: 'Giá trị (VND)', key: 'deal_value' },
      { header: 'Ngày tạo', key: 'created_at' },
    ];
    const data = allLeads.map((l) => ({
      ...l,
      status: LEAD_STATUS_LABELS[l.status] || l.status,
      source: LEAD_SOURCE_LABELS[l.source] || l.source,
      created_at: format(new Date(l.created_at), 'dd/MM/yyyy'),
    }));
    exportToExcel(data, columns, `crm_report_${timeRange}.xlsx`, 'Leads');
  };

  const statCards = [
    {
      label: 'Tổng Leads',
      value: totalLeads,
      icon: Users,
      format: (v: number) => v.toString(),
      color: 'text-primary',
      bg: 'bg-primary-fixed-dim/20',
    },
    {
      label: 'Tỷ lệ chuyển đổi',
      value: conversionRate,
      icon: Target,
      format: (v: number) => `${v.toFixed(1)}%`,
      color: 'text-tertiary',
      bg: 'bg-tertiary/10',
    },
    {
      label: 'Tổng doanh thu',
      value: totalRevenue,
      icon: DollarSign,
      format: (v: number) => `${(v / 1000000).toFixed(1)}M`,
      color: 'text-primary',
      bg: 'bg-primary/10',
    },
    {
      label: 'Giá trị TB/deal',
      value: avgDealValue,
      icon: TrendingUp,
      format: (v: number) => `${(v / 1000000).toFixed(1)}M`,
      color: 'text-tertiary',
      bg: 'bg-tertiary-fixed-dim/20',
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingSpinner size="lg" message="Đang tải báo cáo..." />
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 lg:p-10 max-w-[1400px] mx-auto w-full flex flex-col gap-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-3xl md:text-4xl text-on-surface tracking-tight">Reports</h1>
          <p className="font-body text-on-surface-variant mt-1">Tổng quan hiệu suất kinh doanh</p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          {/* Time Range */}
          <div className="flex bg-surface-container-low rounded-lg p-1">
            {([
              { key: '7d', label: '7 ngày' },
              { key: '30d', label: '30 ngày' },
              { key: '90d', label: '90 ngày' },
              { key: 'all', label: 'Tất cả' },
            ] as { key: TimeRange; label: string }[]).map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setTimeRange(key)}
                className={`px-3 py-1.5 rounded-md font-body text-xs font-medium transition-colors ${
                  timeRange === key ? 'bg-primary text-on-primary shadow-sm' : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <ExportButton onExportPDF={handleExportPDF} onExportExcel={handleExportExcel} />
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card) => (
          <div
            key={card.label}
            className="bg-surface-container-lowest rounded-xl p-6 flex flex-col gap-3 shadow-[0_4px_24px_rgba(27,28,24,0.02)] border border-outline-variant/10 hover:shadow-[0_8px_32px_rgba(27,28,24,0.04)] transition-all"
          >
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${card.bg}`}>
                <card.icon className={`w-5 h-5 ${card.color}`} />
              </div>
              <span className="font-label text-xs uppercase tracking-wider text-on-surface-variant font-medium">{card.label}</span>
            </div>
            <div className="font-headline text-3xl text-on-surface">{card.format(card.value)}</div>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <PipelineChart data={pipelineData} />
        <SourceChart data={sourceData} />
      </div>

      {/* Revenue Chart (full width) */}
      <RevenueChart data={revenueData} />

      {/* Performance Table */}
      <PerformanceTable data={performanceData} />
    </div>
  );
}
