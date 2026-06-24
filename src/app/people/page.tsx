import type { Metadata } from "next";
import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { SectionHeading } from "@/components/section-heading";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "People" };
export const dynamic = "force-dynamic";

export default async function PeoplePage({ searchParams }: { searchParams: Promise<{ q?: string; party?: string }> }) {
  const sp = await searchParams;
  const where: Prisma.PersonWhereInput = {};
  if (sp.q) where.OR = [
    { name: { contains: sp.q, mode: "insensitive" } },
    { position: { contains: sp.q, mode: "insensitive" } },
  ];
  if (sp.party) where.party = { equals: sp.party, mode: "insensitive" };

  const [people, parties] = await Promise.all([
    prisma.person.findMany({ where, orderBy: { name: "asc" }, take: 100, include: { _count: { select: { events: true } } } }).catch(() => []),
    prisma.person.findMany({ where: { party: { not: null } }, distinct: ["party"], select: { party: true }, take: 40 }).catch(() => []),
  ]);

  return (
    <div className="container py-8">
      <SectionHeading kicker="Archive" title="People" description="Politicians, officials, and public figures tracked in the archive." />

      <form method="get" className="mb-6 flex flex-wrap gap-2 rounded-lg border bg-card p-4">
        <input name="q" defaultValue={sp.q} placeholder="Search by name or position…" className="h-9 min-w-[220px] flex-1 rounded-md border border-input bg-transparent px-3 text-sm" />
        <select name="party" defaultValue={sp.party ?? ""} className="h-9 rounded-md border border-input bg-transparent px-2 text-sm">
          <option value="">All parties</option>
          {parties.filter((p) => p.party).map((p) => (<option key={p.party} value={p.party!}>{p.party}</option>))}
        </select>
        <Button type="submit" variant="accent" className="h-9">Search</Button>
      </form>

      {people.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">No people found.</div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {people.map((p) => (
            <Link key={p.id} href={`/people/${p.slug}`} className="group flex items-center gap-3 rounded-lg border bg-card p-4 transition-all hover:border-accent/40 hover:shadow-md">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-secondary font-bold text-secondary-foreground">
                {p.name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
              </div>
              <div className="min-w-0">
                <div className="truncate font-serif font-bold group-hover:text-accent">{p.name}</div>
                <div className="truncate text-xs text-muted-foreground">{[p.party, p.position].filter(Boolean).join(" · ")}</div>
                <div className="mt-0.5 text-xs text-muted-foreground">{p._count.events} linked event{p._count.events === 1 ? "" : "s"}</div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
