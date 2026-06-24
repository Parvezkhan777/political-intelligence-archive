import type { Metadata } from "next";
import Link from "next/link";
import type { Prisma, Event } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { SectionHeading } from "@/components/section-heading";
import { ClaimStatusBadge, EvidenceBadge } from "@/components/classification";
import { EVIDENCE_LEVEL_OPTIONS, CLAIM_STATUS_OPTIONS } from "@/lib/evidence";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Timeline" };
export const dynamic = "force-dynamic";

type SP = Promise<{ q?: string; category?: string; claim?: string; evidence?: string; state?: string; party?: string }>;

export default async function TimelinePage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const where: Prisma.EventWhereInput = { status: "PUBLISHED" };
  if (sp.q) where.title = { contains: sp.q, mode: "insensitive" };
  if (sp.category) where.category = sp.category as never;
  if (sp.claim) where.claimStatus = sp.claim as never;
  if (sp.evidence) where.evidenceLevel = sp.evidence as never;
  if (sp.state) where.stateCode = sp.state;
  if (sp.party) where.people = { some: { person: { party: { equals: sp.party, mode: "insensitive" } } } };

  const [events, states, parties] = await Promise.all([
    prisma.event.findMany({ where, orderBy: [{ year: "asc" }, { date: "asc" }], take: 300 }).catch((): Event[] => []),
    prisma.state.findMany({ orderBy: { name: "asc" }, select: { code: true, name: true } }).catch(() => []),
    prisma.person.findMany({ where: { party: { not: null } }, distinct: ["party"], select: { party: true } }).catch(() => []),
  ]);

  // group by year
  const byYear = new Map<number, Event[]>();
  for (const e of events) {
    if (!byYear.has(e.year)) byYear.set(e.year, []);
    byYear.get(e.year)!.push(e);
  }
  const years = Array.from(byYear.keys()).sort((a, b) => a - b);

  return (
    <div className="container py-8">
      <SectionHeading kicker="Section 5" title="Timeline" description="From 1947 to the present. Filter by category, evidence level, claim status, state, or party." />

      <form method="get" className="mb-8 grid gap-3 rounded-lg border bg-card p-4 sm:grid-cols-2 lg:grid-cols-6">
        <input name="q" defaultValue={sp.q} placeholder="Search…" className="h-9 rounded-md border border-input bg-transparent px-3 text-sm lg:col-span-2" />
        <select name="category" defaultValue={sp.category ?? ""} className="h-9 rounded-md border border-input bg-transparent px-2 text-sm">
          <option value="">All categories</option>
          {["CORRUPTION","SCAM","ELECTORAL","COMMUNAL_VIOLENCE","GOVERNANCE","INFRASTRUCTURE","JUDICIARY","ECONOMY","POLICY"].map((c) => <option key={c} value={c}>{c.replace(/_/g, " ")}</option>)}
        </select>
        <select name="claim" defaultValue={sp.claim ?? ""} className="h-9 rounded-md border border-input bg-transparent px-2 text-sm">
          <option value="">All statuses</option>
          {CLAIM_STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <select name="evidence" defaultValue={sp.evidence ?? ""} className="h-9 rounded-md border border-input bg-transparent px-2 text-sm">
          <option value="">All evidence</option>
          {EVIDENCE_LEVEL_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <select name="state" defaultValue={sp.state ?? ""} className="h-9 rounded-md border border-input bg-transparent px-2 text-sm">
          <option value="">All states</option>
          {states.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}
        </select>
        <div className="flex gap-2 sm:col-span-2 lg:col-span-6">
          <select name="party" defaultValue={sp.party ?? ""} className="h-9 rounded-md border border-input bg-transparent px-2 text-sm">
            <option value="">All parties</option>
            {parties.filter((p) => p.party).map((p) => <option key={p.party} value={p.party!}>{p.party}</option>)}
          </select>
          <Button type="submit" variant="accent" className="h-9">Apply</Button>
          <Button asChild variant="ghost" className="h-9"><a href="/timeline">Reset</a></Button>
        </div>
      </form>

      {events.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">No events match the current filters.</div>
      ) : (
        <div className="relative ml-2 border-l-2 border-border pl-8">
          {years.map((year) => (
            <div key={year} className="mb-10">
              <div className="relative mb-4">
                <span className="absolute -left-[42px] flex h-8 items-center rounded-full bg-accent px-2 font-mono text-sm font-bold text-accent-foreground">{year}</span>
              </div>
              <div className="space-y-3">
                {byYear.get(year)!.map((e) => (
                  <Link key={e.id} href={`/events/${e.slug}`} className="group block rounded-lg border bg-card p-4 transition-all hover:border-accent/40 hover:shadow-md">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-serif font-bold leading-snug group-hover:text-accent">{e.title}</h3>
                      <span className="shrink-0 text-xs text-muted-foreground">{e.date ? formatDate(e.date) : ""}</span>
                    </div>
                    {e.summary && <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{e.summary}</p>}
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className="rounded bg-secondary px-1.5 py-0.5 text-[10px] font-semibold uppercase text-secondary-foreground">{e.category.replace(/_/g, " ")}</span>
                      <ClaimStatusBadge status={e.claimStatus} />
                      <EvidenceBadge level={e.evidenceLevel} showIcon={false} />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
