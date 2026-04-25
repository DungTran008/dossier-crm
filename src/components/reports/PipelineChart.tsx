import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import type { PipelineStat } from '../../types';

interface PipelineChartProps {
  data: PipelineStat[];
}

const COLORS = ['#386948', '#665e53', '#745c27', '#4a7d5a', '#a83836', '#59615a'];

export default function PipelineChart({ data }: PipelineChartProps) {
  return (
    <div className="bg-surface-container-lowest rounded-2xl p-6 border border-outline-variant/10 shadow-[0_4px_24px_rgba(27,28,24,0.02)]">
      <h3 className="font-headline text-lg text-on-surface mb-6">Pipeline theo trạng thái</h3>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#abb4ac40" />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: '#59615a', fontFamily: 'Public Sans' }}
            tickLine={false}
            axisLine={{ stroke: '#abb4ac40' }}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#59615a', fontFamily: 'Public Sans' }}
            tickLine={false}
            axisLine={false}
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
            formatter={(value: number) => [`${value} leads`, 'Số lượng']}
          />
          <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={48}>
            {data.map((_, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
