import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { SectionHeading } from "@/components/section-heading";
import { Building2 } from "lucide-react";

export const metadata: Metadata = { title: "Organizations" };
export const dynamic = "force-dynamic";

export default async function OrganizationsPage() {
  const orgs = await prisma.organization
    .findMany({ orderBy: { name: "asc" }, take: 100, include: { _count: { select: { events: true, people: true } } } })
    .catch(() => []);

  return (
    <div className="container py-8">
      <SectionHeading kicker="Archive" title="Organizations" description="Parties, agencies, courts, regulators, corporations, and media." />

      {orgs.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">No organizations found.</div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {orgs.map((o) => (
            <Link key={o.id} href={`/organizations/${o.slug}`} className="group rounded-lg border bg-card p-4 transition-all hover:border-accent/40 hover:shadow-md">
              <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wide text-accent">
                <Building2 className="h-3 w-3" /> {o.type.replace(/_/g, " ")}
              </div>
              <h3 className="mt-1 font-serif font-bold group-hover:text-accent">{o.name}</h3>
              {o.description && <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{o.description}</p>}
              <div className="mt-2 text-xs text-muted-foreground">{o._count.events} events · {o._count.people} people</div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
