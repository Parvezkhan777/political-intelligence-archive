import Link from "next/link";
import type { Metadata } from "next";
import { STATS_NAV } from "@/lib/constants";
import { getDashboardIndicators } from "@/lib/queries";
import { MetricCard } from "@/components/charts/metric-card";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = { title: "Statistics" };
export const dynamic = "force-dynamic";

export default async function StatsOverviewPage() {
  const indicators = await getDashboardIndicators();
  const highlights = indicators.slice(0, 8);

  return (
    <div>
      <div className="mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {STATS_NAV.map((s) => (
          <Link key={s.href} href={s.href} className="group flex items-center justify-between rounded-lg border bg-card p-4 transition-all hover:border-accent/40 hover:shadow-md">
            <span className="font-serif font-bold group-hover:text-accent">{s.title}</span>
            <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-accent" />
          </Link>
        ))}
      </div>

      <h2 className="section-rule font-serif text-xl font-bold">Headline indicators</h2>
      {highlights.length === 0 ? (
        <p className="text-sm text-muted-foreground">No data yet — run the seed script.</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {highlights.map((ind) => (
            <MetricCard key={ind.key} indicator={ind} />
          ))}
        </div>
      )}
    </div>
  );
}
