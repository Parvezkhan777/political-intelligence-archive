import type { Metadata } from "next";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { EventCard } from "@/components/event-card";
import { SectionHeading } from "@/components/section-heading";
import { EVIDENCE_LEVEL_OPTIONS, CLAIM_STATUS_OPTIONS } from "@/lib/evidence";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Events" };
export const dynamic = "force-dynamic";

const CATEGORIES = [
  "CORRUPTION","SCAM","ELECTORAL","COMMUNAL_VIOLENCE","LAW_AND_ORDER","JUDICIARY","LEGISLATION",
  "POLICY","GOVERNANCE","INFRASTRUCTURE","DISASTER","ENVIRONMENT","DEFENCE_SECURITY","FOREIGN_POLICY",
  "ECONOMY","HEALTH","EDUCATION","CIVIL_RIGHTS","OTHER",
];

type SP = Promise<{ q?: string; category?: string; claim?: string; evidence?: string; sort?: string }>;

export default async function EventsPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const where: Prisma.EventWhereInput = { status: "PUBLISHED" };
  if (sp.q) where.OR = [
    { title: { contains: sp.q, mode: "insensitive" } },
    { summary: { contains: sp.q, mode: "insensitive" } },
    { description: { contains: sp.q, mode: "insensitive" } },
  ];
  if (sp.category) where.category = sp.category as never;
  if (sp.claim) where.claimStatus = sp.claim as never;
  if (sp.evidence) where.evidenceLevel = sp.evidence as never;

  const orderBy: Prisma.EventOrderByWithRelationInput =
    sp.sort === "oldest" ? { year: "asc" } : sp.sort === "reliability" ? { reliabilityScore: "desc" } : { year: "desc" };

  const events = await prisma.event.findMany({ where, orderBy, take: 60 }).catch(() => []);

  return (
    <div className="container py-8">
      <SectionHeading
        kicker="Archive"
        title="Events & Controversies"
        description="Every entry classified by evidence level and claim status. Filter the record below."
      />

      <form method="get" className="mb-6 grid gap-3 rounded-lg border bg-card p-4 sm:grid-cols-2 lg:grid-cols-5">
        <input
          name="q"
          defaultValue={sp.q}
          placeholder="Search events…"
          className="h-9 rounded-md border border-input bg-transparent px-3 text-sm lg:col-span-2"
        />
        <Field name="category" label="Category" value={sp.category} options={CATEGORIES.map((c) => ({ value: c, label: c.replace(/_/g, " ") }))} />
        <Field name="claim" label="Claim status" value={sp.claim} options={CLAIM_STATUS_OPTIONS} />
        <Field name="evidence" label="Evidence" value={sp.evidence} options={EVIDENCE_LEVEL_OPTIONS} />
        <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-5">
          <Field name="sort" label="Sort" value={sp.sort} options={[{ value: "newest", label: "Newest" }, { value: "oldest", label: "Oldest" }, { value: "reliability", label: "Most reliable" }]} />
          <Button type="submit" variant="accent" className="h-9">Apply filters</Button>
          <Button asChild variant="ghost" className="h-9"><a href="/events">Reset</a></Button>
        </div>
      </form>

      <p className="mb-4 text-sm text-muted-foreground">{events.length} result{events.length === 1 ? "" : "s"}</p>

      {events.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
          No events match. Seed the database or adjust filters.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((e) => (
            <EventCard key={e.id} event={e} />
          ))}
        </div>
      )}
    </div>
  );
}

function Field({
  name,
  label,
  value,
  options,
}: {
  name: string;
  label: string;
  value?: string;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
      {label}
      <select name={name} defaultValue={value ?? ""} className="h-9 rounded-md border border-input bg-transparent px-2 text-sm text-foreground">
        <option value="">All</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </label>
  );
}
