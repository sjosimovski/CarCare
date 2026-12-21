/**
 * charts/SpendOverTimeChart.tsx — monthly spend as a smooth area chart.
 * A gradient-filled curve with a dashed crosshair and a glowing marker on the
 * hovered month. Colours come from the validated series palette.
 */

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { DashboardSummary } from '@carcare/shared';
import { formatMonth, formatMonthLong, formatMoney } from '../../../lib/formatters';
import { useChartColors } from '../useChartColors';
import { tooltipContentStyle, tooltipTextStyle } from '../chartTooltip';

/** Compact axis label: 1250 -> "1.3k". The tooltip keeps the exact amount. */
function compact(value: number) {
  return value >= 1000 ? `${(value / 1000).toFixed(1)}k` : String(Math.round(value));
}

export function SpendOverTimeChart({ data }: { data: DashboardSummary['spendOverTime'] }) {
  const colors = useChartColors();
  const accent = colors.series[0];

  // `month` is the short axis label, `full` the tooltip heading ("February 2024").
  const chartData = data.map((d) => ({ month: formatMonth(d.month), full: formatMonthLong(d.month), total: d.total }));

  // The first month of each year, so a dashed divider can name the year.
  const yearStarts = data
    .filter((d, i) => i === 0 || d.month.slice(0, 4) !== data[i - 1]!.month.slice(0, 4))
    .map((d) => ({ x: formatMonth(d.month), year: d.month.slice(0, 4) }));

  /** Tooltip heading: the full month and year of the hovered point. */
  const tooltipLabel = (_: unknown, payload: ReadonlyArray<{ payload?: { full?: string } }>) =>
    payload?.[0]?.payload?.full ?? '';

  // A curve needs at least two points. With a single month (e.g. a narrow date
  // range) draw one clear bar instead, so the chart never looks empty.
  if (chartData.length < 2) {
    return (
      <ResponsiveContainer width="100%" height={340}>
        <BarChart data={chartData} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="4 6" stroke={colors.grid} strokeOpacity={0.5} vertical={false} />
          <XAxis dataKey="month" stroke={colors.text} fontSize={12} tickLine={false} axisLine={false} tickMargin={10} />
          <YAxis stroke={colors.text} fontSize={12} tickLine={false} axisLine={false} width={44} tickFormatter={compact} />
          <Tooltip
            cursor={{ fill: colors.grid, fillOpacity: 0.18 }}
            labelFormatter={tooltipLabel}
            contentStyle={tooltipContentStyle}
            labelStyle={tooltipTextStyle}
            itemStyle={tooltipTextStyle}
            formatter={(value: number) => [formatMoney(value), 'Spend']}
          />
          <Bar dataKey="total" fill={accent} barSize={56} radius={[10, 10, 0, 0]} animationDuration={800} />
        </BarChart>
      </ResponsiveContainer>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={340}>
      <AreaChart data={chartData} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
        {/* Gradient fill: strong at the line, fading to nothing at the baseline. */}
        <defs>
          <linearGradient id="spendFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={accent} stopOpacity={0.4} />
            <stop offset="100%" stopColor={accent} stopOpacity={0} />
          </linearGradient>
        </defs>

        {/* Recessive horizontal gridlines only. */}
        <CartesianGrid strokeDasharray="4 6" stroke={colors.grid} strokeOpacity={0.5} vertical={false} />
        <XAxis
          dataKey="month"
          stroke={colors.text}
          fontSize={12}
          tickLine={false}
          axisLine={false}
          tickMargin={10}
          minTickGap={12}
        />
        <YAxis
          stroke={colors.text}
          fontSize={12}
          tickLine={false}
          axisLine={false}
          width={44}
          tickFormatter={compact}
        />
        {/* A dashed divider at the start of each year, labelled with that year. */}
        {yearStarts.map(({ x, year }) => (
          <ReferenceLine
            key={year}
            x={x}
            stroke={colors.text}
            strokeOpacity={0.35}
            strokeDasharray="2 5"
            label={{ value: year, position: 'insideTopLeft', fill: colors.text, fontSize: 12, fontWeight: 600 }}
          />
        ))}
        <Tooltip
          cursor={{ stroke: colors.text, strokeOpacity: 0.4, strokeDasharray: '4 4' }}
          labelFormatter={tooltipLabel}
          contentStyle={tooltipContentStyle}
          labelStyle={tooltipTextStyle}
          itemStyle={tooltipTextStyle}
          formatter={(value: number) => [formatMoney(value), 'Spend']}
        />
        <Area
          type="monotone"
          dataKey="total"
          stroke={accent}
          strokeWidth={2.5}
          fill="url(#spendFill)"
          dot={false}
          activeDot={{ r: 5, fill: accent, stroke: 'hsl(var(--card))', strokeWidth: 2 }}
          animationDuration={900}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
