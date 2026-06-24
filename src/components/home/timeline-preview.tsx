"use client";

import Link from "next/link";
import { ClaimStatusBadge } from "@/components/classification";

type TimelineItem = {
  id: string;
  title: string;
  slug: string;
  year: number;
  category: string;
  claimStatus: import("@prisma/client").ClaimStatus;
};

export function TimelinePreview({ events }: { events: TimelineItem[] }) {
  if (events.length === 0) {
    return <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">No timeline events yet.</p>;
  }

  return (
    <div className="relative">
      <div className="absolute left-0 right-0 top-6 h-px bg-border" aria-hidden />
      <div className="no-scrollbar flex gap-4 overflow-x-auto pb-4">
        {events.map((e) => (
          <Link
            key={e.id}
            href={`/events/${e.slug}`}
            className="group relative w-64 shrink-0 pt-12"
          >
            <span className="absolute left-6 top-[18px] h-3 w-3 -translate-x-1/2 rounded-full border-2 border-accent bg-background group-hover:bg-accent" />
            <span className="absolute left-0 top-0 font-mono text-sm font-bold text-accent">{e.year}</span>
            <div className="rounded-lg border bg-card p-3 shadow-sm transition-all group-hover:border-accent/40 group-hover:shadow-md">
              <div className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                {e.category.replace(/_/g, " ")}
              </div>
              <div className="mt-1 line-clamp-2 font-serif text-sm font-bold leading-snug group-hover:text-accent">{e.title}</div>
              <div className="mt-2">
                <ClaimStatusBadge status={e.claimStatus} />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
