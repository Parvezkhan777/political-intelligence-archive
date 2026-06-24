import Link from "next/link";
import { SectionHeading } from "@/components/section-heading";
import { ClaimStatusBadge, EvidenceBadge } from "@/components/classification";
import { formatDate } from "@/lib/utils";
import { Radio } from "lucide-react";

type BreakingEvent = {
  id: string;
  title: string;
  slug: string;
  summary: string | null;
  category: string;
  date: Date | null;
  year: number;
  updatedAt: Date;
  evidenceLevel: import("@prisma/client").EvidenceLevel;
  claimStatus: import("@prisma/client").ClaimStatus;
  state: { name: string } | null;
};

export function BreakingDevelopments({ events }: { events: BreakingEvent[] }) {
  return (
    <section>
      <SectionHeading
        kicker="Section 2"
        title="Breaking Developments"
        description="Latest events, court cases, investigations, and governance developments."
        href="/events"
      />
      {events.length === 0 ? (
        <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">No developments yet.</p>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {events.map((e) => (
            <Link
              key={e.id}
              href={`/events/${e.slug}`}
              className="group rounded-lg border bg-card p-4 shadow-sm transition-all hover:border-accent/40 hover:shadow-md"
            >
              <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wide text-accent">
                <Radio className="h-3 w-3" /> {e.category.replace(/_/g, " ")}
                <span className="ml-auto font-normal text-muted-foreground">{formatDate(e.date) !== "—" ? formatDate(e.date) : e.year}</span>
              </div>
              <h3 className="mt-2 font-serif text-base font-bold leading-snug group-hover:text-accent">{e.title}</h3>
              {e.summary && <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{e.summary}</p>}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <ClaimStatusBadge status={e.claimStatus} />
                <EvidenceBadge level={e.evidenceLevel} showIcon={false} />
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
