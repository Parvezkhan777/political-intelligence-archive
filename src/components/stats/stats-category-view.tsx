import type { IndicatorWithPoints } from "@/lib/queries";
import { TrendChart } from "@/components/charts/trend-chart";
import { formatNumber, trendOf } from "@/lib/utils";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";

export function StatsCategoryView({ indicators }: { indicators: IndicatorWithPoints[] }) {
  if (indicators.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
        No indicators in this category yet. Run <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">npm run db:seed</code>.
      </div>
    );
  }

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {indicators.map((ind, i) => {
        const latest = ind.points.at(-1);
        const prev = ind.points.at(-2);
        const t = latest && prev ? trendOf(latest.value, prev.value, ind.higherIsBetter) : null;
        const Icon = !t || t.flat ? Minus : t.rising ? ArrowUpRight : ArrowDownRight;
        const color = !t ? "#64748b" : t.good ? "#059669" : "#dc2626";
        return (
          <div key={ind.key} className="rounded-lg border bg-card p-5 shadow-sm">
            <div className="mb-3 flex items-start justify-between gap-3">
              <div>
                <h3 className="font-serif text-lg font-bold">{ind.name}</h3>
                {ind.unit && <p className="text-xs text-muted-foreground">{ind.unit}</p>}
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold tabular-nums">{latest ? formatNumber(latest.value, { maximumFractionDigits: 2 }) : "—"}</div>
                {t && (
                  <div className="inline-flex items-center gap-0.5 text-xs font-semibold" style={{ color }}>
                    <Icon className="h-3 w-3" /> {Math.abs(t.pct).toFixed(1)}% YoY
                  </div>
                )}
              </div>
            </div>
            <TrendChart data={ind.points} type={i % 3 === 1 ? "bar" : "area"} color="#1e3a8a" height={220} unit={ind.unit} />
            <p className="mt-2 text-xs text-muted-foreground">
              {ind.points.length > 0 ? `${ind.points[0].year}–${ind.points.at(-1)!.year}` : ""} · higher is {ind.higherIsBetter ? "better" : "worse"}
            </p>
          </div>
        );
      })}
    </div>
  );
}
