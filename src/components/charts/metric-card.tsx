"use client";

import { Area, AreaChart, ResponsiveContainer, Tooltip, YAxis } from "recharts";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import type { IndicatorWithPoints } from "@/lib/queries";
import { cn, formatNumber, trendOf } from "@/lib/utils";

export function MetricCard({ indicator }: { indicator: IndicatorWithPoints }) {
  const pts = indicator.points;
  const latest = pts.at(-1);
  const previous = pts.at(-2);
  const trend = latest && previous ? trendOf(latest.value, previous.value, indicator.higherIsBetter) : null;

  const TrendIcon = !trend || trend.flat ? Minus : trend.rising ? ArrowUpRight : ArrowDownRight;
  const color = !trend ? "#64748b" : trend.good ? "#059669" : "#dc2626";

  return (
    <div className="group flex flex-col rounded-lg border bg-card p-4 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-medium text-muted-foreground">{indicator.name}</span>
        {trend && (
          <span className="inline-flex items-center gap-0.5 text-xs font-semibold" style={{ color }}>
            <TrendIcon className="h-3 w-3" />
            {Math.abs(trend.pct).toFixed(1)}%
          </span>
        )}
      </div>

      <div className="mt-1 flex items-baseline gap-1">
        <span className="text-2xl font-bold tabular-nums tracking-tight">
          {latest ? formatNumber(latest.value, { maximumFractionDigits: 2 }) : "—"}
        </span>
        {indicator.unit && <span className="text-xs text-muted-foreground">{indicator.unit}</span>}
      </div>

      <div className="mt-2 h-10">
        {pts.length > 1 ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={pts} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id={`grad-${indicator.key}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={color} stopOpacity={0.35} />
                  <stop offset="100%" stopColor={color} stopOpacity={0} />
                </linearGradient>
              </defs>
              <YAxis hide domain={["dataMin", "dataMax"]} />
              <Tooltip
                cursor={{ stroke: color, strokeWidth: 1 }}
                contentStyle={{ fontSize: 11, padding: "2px 8px", borderRadius: 6 }}
                labelFormatter={(l) => `Year ${l}`}
                formatter={(v: number) => [formatNumber(v, { maximumFractionDigits: 2 }), indicator.name]}
              />
              <Area type="monotone" dataKey="value" stroke={color} strokeWidth={1.5} fill={`url(#grad-${indicator.key})`} />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className={cn("flex h-full items-center text-[10px] text-muted-foreground")}>No series data</div>
        )}
      </div>

      {latest && previous && (
        <div className="mt-1 text-[10px] text-muted-foreground">
          {previous.year}: {formatNumber(previous.value, { maximumFractionDigits: 2 })} → {latest.year}
        </div>
      )}
    </div>
  );
}
