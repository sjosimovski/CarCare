/**
 * charts/SpendByTypeChart.tsx — spend per service category as a thin donut.
 * The total sits in the centre, and a custom legend lists each category with
 * its amount and share. The legend carries identity, so colour is never alone.
 */

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { SERVICE_TYPE_LABELS, type DashboardSummary } from '@carcare/shared';
import { formatMoney } from '../../../lib/formatters';
import { useChartColors } from '../useChartColors';
import { tooltipContentStyle, tooltipTextStyle } from '../chartTooltip';

export function SpendByTypeChart({ data }: { data: DashboardSummary['spendByType'] }) {
  const colors = useChartColors();

  // Four named categories at most: the categorical palette has five slots, and the
  // fifth is "Other" so no colour is ever reused for a second category.
  const sorted = [...data].sort((a, b) => b.total - a.total);
  const named = sorted.slice(0, 4).map((d) => ({ name: SERVICE_TYPE_LABELS[d.type], value: d.total }));
  const restTotal = sorted.slice(4).reduce((sum, d) => sum + d.total, 0);
  const chartData = restTotal > 0 ? [...named, { name: 'Other', value: restTotal }] : named;
  const total = chartData.reduce((sum, d) => sum + d.value, 0);
  const slotColor = (i: number, name: string) =>
    name === 'Other' ? colors.text : colors.series[i % colors.series.length];

  return (
    <div className="flex flex-col gap-6">
      <div className="relative h-56">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="name"
              innerRadius={68}
              outerRadius={92}
              paddingAngle={3}
              cornerRadius={8}
              stroke="none"
              animationDuration={800}
            >
              {chartData.map((d, i) => (
                <Cell key={d.name} fill={slotColor(i, d.name)} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={tooltipContentStyle}
              labelStyle={tooltipTextStyle}
              itemStyle={tooltipTextStyle}
              formatter={(value: number, name) => [formatMoney(value), name as string]}
            />
          </PieChart>
        </ResponsiveContainer>

        {/* Total in the donut's hole. Pointer events pass through to the chart. */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Total</span>
          <span className="mt-0.5 text-xl font-semibold tracking-tight tnum">{formatMoney(total)}</span>
        </div>
      </div>

      {/* Custom legend: colour dot, name, share and amount. */}
      <ul className="flex flex-col gap-2.5">
        {chartData.map((d, i) => {
          const share = total ? Math.round((d.value / total) * 100) : 0;
          return (
            <li key={d.name} className="flex items-center gap-3 text-sm">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: slotColor(i, d.name) }}
              />
              <span className="min-w-0 flex-1 truncate">{d.name}</span>
              <span className="text-xs text-muted-foreground tnum">{share}%</span>
              <span className="w-20 text-right font-medium tnum">{formatMoney(d.value)}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
