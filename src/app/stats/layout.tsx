import Link from "next/link";
import { STATS_NAV } from "@/lib/constants";
import { BarChart3 } from "lucide-react";

export default function StatsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="container py-8">
      <div className="mb-6">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-accent">
          <BarChart3 className="h-4 w-4" /> Statistics
        </div>
        <h1 className="mt-1 font-serif text-3xl font-bold tracking-tight">Statistics Dashboard</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Historical trends and comparisons across the economy, crime, governance, elections, infrastructure, and states.
          Figures are representative sample data pending sourced official statistics.
        </p>
      </div>

      <nav className="mb-8 flex flex-wrap gap-1 border-b">
        <Link href="/stats" className="border-b-2 border-transparent px-3 py-2 text-sm font-medium text-muted-foreground hover:border-accent hover:text-foreground">
          Overview
        </Link>
        {STATS_NAV.map((s) => (
          <Link
            key={s.href}
            href={s.href}
            className="border-b-2 border-transparent px-3 py-2 text-sm font-medium text-muted-foreground hover:border-accent hover:text-foreground"
          >
            {s.title}
          </Link>
        ))}
      </nav>

      {children}
    </div>
  );
}
