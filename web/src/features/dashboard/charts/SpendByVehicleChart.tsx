/**
 * charts/SpendByVehicleChart.tsx — spend per vehicle as thin horizontal bars on
 * a faint track, with the amount at each bar's end. Horizontal bars read well
 * when the labels (vehicle names) are long.
 */

import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { DashboardSummary } from '@carcare/shared';
import { formatMoney } from '../../../lib/formatters';
import { useChartColors } from '../useChartColors';
import { tooltipContentStyle, tooltipTextStyle } from '../chartTooltip';

export function SpendByVehicleChart({ data }: { data: DashboardSummary['spendByVehicle'] }) {
  const colors = useChartColors();
  const chartData = data.map((d) => ({ name: d.label, total: d.total }));

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={chartData} layout="vertical" margin={{ top: 4, right: 72, left: 4, bottom: 4 }}>
        <XAxis type="number" hide domain={[0, 'dataMax']} />
        <YAxis
          type="category"
          dataKey="name"
          stroke={colors.text}
          fontSize={12}
          tickLine={false}
          axisLine={false}
          width={130}
        />
        <Tooltip
          cursor={{ fill: colors.grid, fillOpacity: 0.18 }}
          contentStyle={tooltipContentStyle}
          labelStyle={tooltipTextStyle}
          itemStyle={tooltipTextStyle}
          formatter={(value: number) => [formatMoney(value), 'Spend']}
        />
        <Bar
          dataKey="total"
          barSize={14}
          radius={[7, 7, 7, 7]}
          // A faint full-length track behind each bar gives the thin-bar look.
          background={{ fill: colors.grid, fillOpacity: 0.25, radius: 7 }}
          animationDuration={800}
        >
          {/* One accent for every bar: the vehicle names already identify them. */}
          {chartData.map((_, i) => (
            <Cell key={i} fill={colors.series[0]} />
          ))}
          <LabelList
            dataKey="total"
            position="right"
            formatter={(v: number) => formatMoney(v)}
            style={{ fill: colors.text, fontSize: 12, fontVariantNumeric: 'tabular-nums' }}
          />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
