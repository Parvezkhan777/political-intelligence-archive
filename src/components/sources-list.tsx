import type { Source } from "@prisma/client";
import { ExternalLink, FileText } from "lucide-react";
import { reliabilityBand } from "@/lib/evidence";
import { formatDate, cn } from "@/lib/utils";

export function SourcesList({ sources }: { sources: Source[] }) {
  if (!sources.length) {
    return <p className="text-sm text-muted-foreground">No sources attached yet.</p>;
  }
  return (
    <ol className="space-y-3">
      {sources
        .slice()
        .sort((a, b) => b.reliabilityScore - a.reliabilityScore)
        .map((s, i) => {
          const band = reliabilityBand(s.reliabilityScore);
          return (
            <li key={s.id} className="flex gap-3 rounded-md border bg-card p-3">
              <span className="mt-0.5 font-mono text-xs text-muted-foreground">[{i + 1}]</span>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-medium leading-snug">{s.title || s.publication || s.url || "Untitled source"}</span>
                  <span className={cn("shrink-0 text-xs font-semibold", band.className)}>{s.reliabilityScore}/100</span>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                  {s.publication && <span className="inline-flex items-center gap-1"><FileText className="h-3 w-3" />{s.publication}</span>}
                  {s.author && <span>{s.author}</span>}
                  {s.publicationDate && <span>{formatDate(s.publicationDate)}</span>}
                  {s.url && (
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-accent hover:underline">
                      Source <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  {s.archiveUrl && (
                    <a href={s.archiveUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">
                      Archived
                    </a>
                  )}
                </div>
                {s.quote && <blockquote className="mt-2 border-l-2 pl-2 text-sm italic text-muted-foreground">“{s.quote}”</blockquote>}
              </div>
            </li>
          );
        })}
    </ol>
  );
}
