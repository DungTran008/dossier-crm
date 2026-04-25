import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import type { RevenueStat } from '../../types';

interface RevenueChartProps {
  data: RevenueStat[];
}

export default function RevenueChart({ data }: RevenueChartProps) {
  return (
    <div className="bg-surface-container-lowest rounded-2xl p-6 border border-outline-variant/10 shadow-[0_4px_24px_rgba(27,28,24,0.02)]">
      <h3 className="font-headline text-lg text-on-surface mb-6">Doanh thu theo thời gian</h3>
      <ResponsiveContainer width="100%" height={280}>
        <AreaChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
          <defs>
            <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#386948" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#386948" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#abb4ac40" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 11, fill: '#59615a', fontFamily: 'Public Sans' }}
            tickLine={false}
            axisLine={{ stroke: '#abb4ac40' }}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#59615a', fontFamily: 'Public Sans' }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => `${(value / 1000000).toFixed(0)}M`}
          />
          <Tooltip
            contentStyle={{
              background: '#ffffff',
              border: '1px solid #abb4ac30',
              borderRadius: '12px',
              fontFamily: 'Public Sans',
              fontSize: 12,
              boxShadow: '0 8px 24px rgba(27,28,24,0.08)',
            }}
            formatter={(value: number) => [`${value.toLocaleString('vi-VN')} VND`, 'Doanh thu']}
          />
          <Area
            type="monotone"
            dataKey="revenue"
            stroke="#386948"
            strokeWidth={2}
            fill="url(#revenueGradient)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
