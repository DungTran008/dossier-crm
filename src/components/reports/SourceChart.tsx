import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import type { SourceStat } from '../../types';

interface SourceChartProps {
  data: SourceStat[];
}

const COLORS = ['#386948', '#745c27', '#665e53', '#4a7d5a', '#a83836'];

export default function SourceChart({ data }: SourceChartProps) {
  const total = data.reduce((sum, d) => sum + d.count, 0);

  return (
    <div className="bg-surface-container-lowest rounded-2xl p-6 border border-outline-variant/10 shadow-[0_4px_24px_rgba(27,28,24,0.02)]">
      <h3 className="font-headline text-lg text-on-surface mb-6">Phân bổ theo nguồn</h3>
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={100}
            paddingAngle={3}
            dataKey="count"
            nameKey="label"
            strokeWidth={0}
          >
            {data.map((_, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              background: '#ffffff',
              border: '1px solid #abb4ac30',
              borderRadius: '12px',
              fontFamily: 'Public Sans',
              fontSize: 12,
              boxShadow: '0 8px 24px rgba(27,28,24,0.08)',
            }}
            formatter={(value: number) => [
              `${value} leads (${total > 0 ? ((value / total) * 100).toFixed(1) : 0}%)`,
              'Số lượng',
            ]}
          />
          <Legend
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontFamily: 'Public Sans', fontSize: 12, color: '#59615a' }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
