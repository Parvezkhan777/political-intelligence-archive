"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Check, X, Loader2, ChevronDown, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type DraftDTO = {
  id: string;
  type: string;
  title: string;
  status: string;
  payload: unknown;
  reviewNotes: string | null;
  modelUsed: string | null;
  createdAt: string;
  publishedEntityId: string | null;
};

export function DraftReview({ draft }: { draft: DraftDTO }) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [busy, setBusy] = React.useState<null | "approve" | "reject">(null);
  const [error, setError] = React.useState<string | null>(null);
  const [status, setStatus] = React.useState(draft.status);
  const [link, setLink] = React.useState<string | null>(null);

  async function act(action: "approve" | "reject") {
    setBusy(action);
    setError(null);
    const notes = action === "reject" ? prompt("Reason (optional)") ?? undefined : undefined;
    const res = await fetch(`/api/drafts/${draft.id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, notes }),
    });
    const data = await res.json();
    setBusy(null);
    if (!res.ok) { setError(data.error ?? "Action failed."); return; }
    setStatus(data.status);
    if (data.result?.href) setLink(data.result.href);
    router.refresh();
  }

  const done = status !== "PENDING";

  return (
    <div className={cn("rounded-lg border bg-card", done && "opacity-80")}>
      <div className="flex flex-wrap items-center gap-3 p-4">
        <span className="rounded bg-secondary px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-secondary-foreground">{draft.type}</span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-serif font-bold">{draft.title}</h3>
          <p className="text-xs text-muted-foreground">{draft.modelUsed ? `via ${draft.modelUsed} · ` : ""}{new Date(draft.createdAt).toLocaleString()}</p>
        </div>
        {done ? (
          <span className={cn("rounded-md px-2 py-1 text-xs font-semibold", status === "PUBLISHED" ? "bg-emerald-600 text-white" : "bg-zinc-500 text-white")}>{status}</span>
        ) : (
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" onClick={() => act("reject")} disabled={!!busy}>{busy === "reject" ? <Loader2 className="h-4 w-4 animate-spin" /> : <X className="h-4 w-4" />} Reject</Button>
            <Button size="sm" variant="accent" onClick={() => act("approve")} disabled={!!busy}>{busy === "approve" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Approve & publish</Button>
          </div>
        )}
        <button onClick={() => setOpen((v) => !v)} className="rounded p-1 hover:bg-accent/10"><ChevronDown className={cn("h-4 w-4 transition-transform", open && "rotate-180")} /></button>
      </div>

      {draft.reviewNotes && <p className="border-t bg-amber-500/5 px-4 py-2 text-xs text-amber-700 dark:text-amber-400">{draft.reviewNotes}</p>}
      {error && <p className="border-t px-4 py-2 text-xs text-destructive">{error}</p>}
      {link && (
        <p className="border-t px-4 py-2 text-xs">
          <Link href={link} className="inline-flex items-center gap-1 text-accent hover:underline">View published entry <ExternalLink className="h-3 w-3" /></Link>
        </p>
      )}

      {open && (
        <pre className="max-h-96 overflow-auto border-t bg-muted/40 p-4 text-xs leading-relaxed">{JSON.stringify(draft.payload, null, 2)}</pre>
      )}
    </div>
  );
}
