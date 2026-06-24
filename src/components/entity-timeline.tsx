import type { EventTimelineEntry } from "@prisma/client";
import { formatDate } from "@/lib/utils";

export function EntityTimeline({ entries }: { entries: EventTimelineEntry[] }) {
  if (!entries.length) return <p className="text-sm text-muted-foreground">No timeline entries.</p>;
  const sorted = entries.slice().sort((a, b) => a.sortOrder - b.sortOrder || a.year - b.year);
  return (
    <ol className="relative ml-3 border-l-2 border-border">
      {sorted.map((e) => (
        <li key={e.id} className="mb-6 ml-6">
          <span className="absolute -left-[9px] mt-1 h-4 w-4 rounded-full border-2 border-accent bg-background" />
          <div className="flex items-baseline gap-2">
            <time className="font-mono text-sm font-bold text-accent">{e.date ? formatDate(e.date) : e.year}</time>
          </div>
          <h4 className="mt-0.5 font-semibold">{e.title}</h4>
          {e.description && <p className="mt-1 text-sm text-muted-foreground">{e.description}</p>}
        </li>
      ))}
    </ol>
  );
}
