"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface DailyActivityPoint {
  date: string;
  minutes: number;
  correct: number;
  wrong: number;
}

interface ActivityChartProps {
  data: DailyActivityPoint[];
}

function formatChartDate(value: string): string {
  // YYYY-MM-DD → DD.MM
  return `${value.slice(8, 10)}.${value.slice(5, 7)}`;
}

/**
 * График активности вынесен отдельным чанком: Recharts грузится
 * только в аналитике и только после появления данных.
 */
export default function ActivityChart({ data }: ActivityChartProps) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart
        data={data}
        margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
        <XAxis
          dataKey="date"
          tick={{ fontSize: 12 }}
          tickFormatter={formatChartDate}
          minTickGap={24}
        />
        <YAxis allowDecimals={false} tick={{ fontSize: 12 }} width={40} />
        <Tooltip
          formatter={(value) => [`${String(value)} мин`, "Время"]}
          labelFormatter={(label) => formatChartDate(String(label))}
        />
        <Line
          type="monotone"
          dataKey="minutes"
          name="Минуты"
          stroke="#6C5CE7"
          strokeWidth={3}
          dot={{ r: 3 }}
          activeDot={{ r: 5 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
