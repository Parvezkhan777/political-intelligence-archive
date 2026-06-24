import { SectionHeading } from "@/components/section-heading";
import { MetricCard } from "@/components/charts/metric-card";
import type { IndicatorWithPoints } from "@/lib/queries";
import { Info } from "lucide-react";

export function NationalDashboard({ indicators }: { indicators: IndicatorWithPoints[] }) {
  return (
    <section>
      <SectionHeading
        kicker="Section 1"
        title="National Dashboard"
        description="Headline indicators with multi-year trend and historical comparison."
        href="/stats/economy"
        hrefLabel="Full statistics"
      />

      {indicators.length === 0 ? (
        <EmptyState />
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {indicators.map((ind) => (
              <MetricCard key={ind.key} indicator={ind} />
            ))}
          </div>
          <p className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
            <Info className="h-3.5 w-3.5" />
            Trend colour reflects whether a higher value is desirable for each indicator. Figures are representative
            sample data pending replacement with sourced official statistics.
          </p>
        </>
      )}
    </section>
  );
}

function EmptyState() {
  return (
    <div className="rounded-lg border border-dashed p-8 text-center">
      <p className="text-sm text-muted-foreground">
        No indicators loaded yet. Run <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">npm run db:seed</code> to
        populate the dashboard.
      </p>
    </div>
  );
}
