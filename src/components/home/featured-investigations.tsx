import Link from "next/link";
import { SectionHeading } from "@/components/section-heading";
import { EventCard } from "@/components/event-card";
import { ClaimStatusBadge, EvidenceBadge } from "@/components/classification";
import { formatDate } from "@/lib/utils";
import type { Article, Event } from "@prisma/client";
import { FileText } from "lucide-react";

export function FeaturedInvestigations({
  events,
  articles,
}: {
  events: Event[];
  articles: (Article & { category: { name: string } | null })[];
}) {
  const lead = events[0];
  const rest = events.slice(1, 3);

  if (events.length === 0 && articles.length === 0) return null;

  return (
    <section>
      <SectionHeading
        kicker="Section 3"
        title="Featured Investigations"
        description="Editorial deep-dives and major tracked matters."
        href="/articles"
      />

      <div className="grid gap-4 lg:grid-cols-3">
        {lead && (
          <div className="lg:col-span-2">
            <EventCard event={lead} large />
          </div>
        )}
        <div className="flex flex-col gap-4">
          {rest.map((e) => (
            <EventCard key={e.id} event={e} />
          ))}
        </div>
      </div>

      {articles.length > 0 && (
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {articles.map((a) => (
            <Link
              key={a.id}
              href={`/articles/${a.slug}`}
              className="group rounded-lg border bg-card p-4 shadow-sm transition-all hover:border-accent/40 hover:shadow-md"
            >
              <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                <FileText className="h-3 w-3" /> {a.category?.name ?? "Article"}
              </div>
              <h3 className="mt-2 font-serif text-base font-bold leading-snug group-hover:text-accent">{a.title}</h3>
              {a.summary && <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{a.summary}</p>}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <ClaimStatusBadge status={a.claimStatus} />
                <EvidenceBadge level={a.evidenceLevel} showIcon={false} />
                <span className="ml-auto text-xs text-muted-foreground">{formatDate(a.publicationDate)}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
