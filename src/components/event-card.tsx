import Link from "next/link";
import type { Event } from "@prisma/client";
import { MapPin, Calendar } from "lucide-react";
import { EvidenceBadge, ClaimStatusBadge } from "@/components/classification";
import { formatDate } from "@/lib/utils";

type EventLike = Pick<
  Event,
  "title" | "slug" | "summary" | "year" | "date" | "category" | "location" | "evidenceLevel" | "claimStatus"
>;

export function EventCard({ event, large = false }: { event: EventLike; large?: boolean }) {
  return (
    <Link
      href={`/events/${event.slug}`}
      className="group flex h-full flex-col rounded-lg border bg-card p-5 shadow-sm transition-all hover:border-accent/40 hover:shadow-md"
    >
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <span className="rounded bg-secondary px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-secondary-foreground">
          {event.category.replace(/_/g, " ")}
        </span>
        <ClaimStatusBadge status={event.claimStatus} />
      </div>

      <h3 className={`font-serif font-bold leading-snug tracking-tight group-hover:text-accent ${large ? "text-xl" : "text-base"}`}>
        {event.title}
      </h3>

      {event.summary && (
        <p className={`mt-2 text-sm text-muted-foreground ${large ? "line-clamp-4" : "line-clamp-2"}`}>{event.summary}</p>
      )}

      <div className="mt-auto pt-4">
        <EvidenceBadge level={event.evidenceLevel} />
        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3 w-3" /> {event.date ? formatDate(event.date) : event.year}
          </span>
          {event.location && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3" /> {event.location}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
