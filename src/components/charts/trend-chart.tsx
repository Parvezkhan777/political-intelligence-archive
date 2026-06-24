"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export type SeriesPoint = { year: number; value: number };

const PALETTE = ["#1e3a8a", "#ea7317", "#0d9488", "#7c3aed", "#dc2626", "#0891b2"];

export function TrendChart({
  data,
  type = "area",
  height = 280,
  color = PALETTE[0],
  unit,
}: {
  data: SeriesPoint[];
  type?: "area" | "line" | "bar";
  height?: number;
  color?: string;
  unit?: string | null;
}) {
  if (!data?.length) {
    return (
      <div className="flex items-center justify-center rounded-md border border-dashed text-sm text-muted-foreground" style={{ height }}>
        No data available
      </div>
    );
  }

  const common = (
    <>
      <CartesianGrid strokeDasharray="3 3" className="stroke-border" vertical={false} />
      <XAxis dataKey="year" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
      <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={false} width={44} />
      <Tooltip
        contentStyle={{ fontSize: 12, borderRadius: 8 }}
        formatter={(v: number) => [`${v}${unit ? ` ${unit}` : ""}`, "Value"]}
        labelFormatter={(l) => `Year ${l}`}
      />
    </>
  );

  return (
    <ResponsiveContainer width="100%" height={height}>
      {type === "bar" ? (
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          {common}
          <Bar dataKey="value" fill={color} radius={[3, 3, 0, 0]} />
        </BarChart>
      ) : type === "line" ? (
        <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          {common}
          <Line type="monotone" dataKey="value" stroke={color} strokeWidth={2} dot={{ r: 2 }} />
        </LineChart>
      ) : (
        <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="area-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.3} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          {common}
          <Area type="monotone" dataKey="value" stroke={color} strokeWidth={2} fill="url(#area-fill)" />
        </AreaChart>
      )}
    </ResponsiveContainer>
  );
}

/** Compare several indicators on one multi-line chart. Expects rows keyed by year. */
export function MultiLineChart({
  rows,
  series,
  height = 300,
}: {
  rows: Record<string, number | string>[];
  series: { key: string; name: string }[];
  height?: number;
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={rows} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-border" vertical={false} />
        <XAxis dataKey="year" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
        <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={false} width={44} />
        <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        {series.map((s, i) => (
          <Line key={s.key} type="monotone" dataKey={s.key} name={s.name} stroke={PALETTE[i % PALETTE.length]} strokeWidth={2} dot={false} />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
