"use client";

import * as React from "react";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { StateDatum } from "@/lib/queries";
import { cn, formatNumber } from "@/lib/utils";

const METRICS: { key: string; label: string; unit: string; higherIsBetter: boolean }[] = [
  { key: "state_per_capita", label: "Per-capita income", unit: "₹ '000", higherIsBetter: true },
  { key: "state_literacy", label: "Literacy", unit: "%", higherIsBetter: true },
  { key: "state_crime_rate", label: "Crime rate", unit: "per 100k", higherIsBetter: false },
  { key: "state_pending_cases", label: "Pending court cases", unit: "lakh", higherIsBetter: false },
];

export function StatesExplorer({ states, initialState }: { states: StateDatum[]; initialState?: string }) {
  const [metricKey, setMetricKey] = React.useState(METRICS[0].key);
  const metric = METRICS.find((m) => m.key === metricKey)!;

  const rows = states
    .map((s) => ({ code: s.code, name: s.name, value: s.metrics[metricKey] ?? 0, highlight: s.code === initialState }))
    .sort((a, b) => (metric.higherIsBetter ? b.value - a.value : a.value - b.value));

  if (states.length === 0) {
    return <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">No state data — run the seed script.</div>;
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        {METRICS.map((m) => (
          <button
            key={m.key}
            onClick={() => setMetricKey(m.key)}
            className={cn("rounded-full border px-3 py-1 text-xs font-medium transition-colors", metricKey === m.key ? "border-accent bg-accent text-accent-foreground" : "hover:bg-accent/10")}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="rounded-lg border bg-card p-4">
        <h3 className="mb-1 font-serif text-lg font-bold">States ranked by {metric.label.toLowerCase()}</h3>
        <p className="mb-4 text-xs text-muted-foreground">{metric.unit} · {metric.higherIsBetter ? "higher is better" : "lower is better"}</p>
        <ResponsiveContainer width="100%" height={Math.max(320, rows.length * 26)}>
          <BarChart data={rows} layout="vertical" margin={{ left: 8, right: 16 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} className="stroke-border" />
            <XAxis type="number" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} formatter={(v: number) => [`${formatNumber(v)} ${metric.unit}`, metric.label]} />
            <Bar dataKey="value" radius={[0, 3, 3, 0]}>
              {rows.map((r) => (
                <Cell key={r.code} fill={r.highlight ? "#ea7317" : "#1e3a8a"} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-6 overflow-x-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-3 py-2">#</th>
              <th className="px-3 py-2">State</th>
              <th className="px-3 py-2">Capital</th>
              <th className="px-3 py-2 text-right">Population</th>
              {METRICS.map((m) => (
                <th key={m.key} className="px-3 py-2 text-right">{m.label}</th>
              ))}
              <th className="px-3 py-2 text-right">Events</th>
            </tr>
          </thead>
          <tbody>
            {states
              .slice()
              .sort((a, b) => (b.metrics[metricKey] ?? 0) - (a.metrics[metricKey] ?? 0))
              .map((s, i) => (
                <tr key={s.code} className={cn("border-t", s.code === initialState && "bg-accent/5")}>
                  <td className="px-3 py-2 text-muted-foreground">{i + 1}</td>
                  <td className="px-3 py-2 font-medium">{s.name}</td>
                  <td className="px-3 py-2 text-muted-foreground">{s.capital}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{s.population ? formatNumber(s.population) : "—"}</td>
                  {METRICS.map((m) => (
                    <td key={m.key} className="px-3 py-2 text-right tabular-nums">{typeof s.metrics[m.key] === "number" ? formatNumber(s.metrics[m.key]) : "—"}</td>
                  ))}
                  <td className="px-3 py-2 text-right tabular-nums">{s.eventCount}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
