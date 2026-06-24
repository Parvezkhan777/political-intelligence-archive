import Link from "next/link";
import { GlobalSearch } from "@/components/layout/global-search";
import { SITE } from "@/lib/constants";
import { ShieldCheck, Network, BarChart3, Clock } from "lucide-react";

export function Hero({ stats }: { stats: { events: number; people: number; orgs: number; sources: number } }) {
  return (
    <section className="border-b bg-gradient-to-b from-secondary/40 to-background">
      <div className="container py-12 md:py-16">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border bg-background px-3 py-1 text-xs font-medium text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-accent" /> Every claim classified · Never assumes an allegation is a fact
          </div>
          <h1 className="font-serif text-4xl font-bold tracking-tight md:text-5xl text-balance">{SITE.name}</h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-muted-foreground md:text-lg text-balance">{SITE.description}</p>

          <div className="mx-auto mt-6 max-w-xl">
            <GlobalSearch />
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
            <Quick label="Events" value={stats.events} icon={<Clock className="h-4 w-4" />} href="/events" />
            <Quick label="People" value={stats.people} icon={<Network className="h-4 w-4" />} href="/people" />
            <Quick label="Organizations" value={stats.orgs} icon={<Network className="h-4 w-4" />} href="/organizations" />
            <Quick label="Sources" value={stats.sources} icon={<BarChart3 className="h-4 w-4" />} href="/articles" />
          </div>
        </div>
      </div>
    </section>
  );
}

function Quick({ label, value, icon, href }: { label: string; value: number; icon: React.ReactNode; href: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-1.5 hover:text-foreground">
      {icon}
      <span className="font-bold tabular-nums text-foreground">{value}</span> {label}
    </Link>
  );
}
