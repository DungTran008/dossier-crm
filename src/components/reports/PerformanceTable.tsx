import type { PerformanceStat } from '../../types';

interface PerformanceTableProps {
  data: PerformanceStat[];
}

export default function PerformanceTable({ data }: PerformanceTableProps) {
  return (
    <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/10 shadow-[0_4px_24px_rgba(27,28,24,0.02)] overflow-hidden">
      <div className="px-6 py-5">
        <h3 className="font-headline text-lg text-on-surface">Hiệu suất nhân viên</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-t border-b border-surface-container-high bg-surface-container/20">
              <th className="py-3 px-6 font-label text-xs uppercase tracking-wider text-on-surface-variant font-semibold">Nhân viên</th>
              <th className="py-3 px-6 font-label text-xs uppercase tracking-wider text-on-surface-variant font-semibold text-center">Leads</th>
              <th className="py-3 px-6 font-label text-xs uppercase tracking-wider text-on-surface-variant font-semibold text-center">Chuyển đổi</th>
              <th className="py-3 px-6 font-label text-xs uppercase tracking-wider text-on-surface-variant font-semibold text-center">Tỷ lệ</th>
              <th className="py-3 px-6 font-label text-xs uppercase tracking-wider text-on-surface-variant font-semibold text-right">Doanh thu</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-container-low font-body text-sm">
            {data.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-on-surface-variant">Chưa có dữ liệu.</td>
              </tr>
            ) : (
              data.map((row, idx) => {
                const rateColor = row.conversion_rate >= 50 ? 'text-primary' : row.conversion_rate >= 25 ? 'text-tertiary' : 'text-error';
                return (
                  <tr key={row.user_id || idx} className="hover:bg-surface-container-low/50 transition-colors">
                    <td className="py-3 px-6">
                      <div className="flex items-center gap-3">
                        {row.avatar_url ? (
                          <img src={row.avatar_url} alt="" className="w-8 h-8 rounded-full object-cover" />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center font-medium text-xs text-on-surface-variant">
                            {row.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <span className="font-medium text-on-surface">{row.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-6 text-center text-on-surface-variant">{row.total_leads}</td>
                    <td className="py-3 px-6 text-center text-on-surface-variant">{row.converted}</td>
                    <td className="py-3 px-6 text-center">
                      <span className={`font-medium ${rateColor}`}>{row.conversion_rate.toFixed(1)}%</span>
                    </td>
                    <td className="py-3 px-6 text-right font-medium text-on-surface">
                      {row.revenue.toLocaleString('vi-VN')} ₫
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
