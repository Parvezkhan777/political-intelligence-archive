"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, Save, Send, Archive, Eye, Pencil, ExternalLink } from "lucide-react";
import { Markdown } from "@/components/markdown";
import { Button } from "@/components/ui/button";
import { EVIDENCE_LEVEL_OPTIONS, CLAIM_STATUS_OPTIONS } from "@/lib/evidence";

type Initial = {
  id?: string; title?: string; slug?: string; summary?: string; content?: string;
  status?: string; featured?: boolean; evidenceLevel?: string; claimStatus?: string; categoryId?: string | null;
};

export function ArticleEditor({ initial, categories }: { initial?: Initial; categories: { id: string; name: string }[] }) {
  const router = useRouter();
  const [form, setForm] = React.useState({
    title: initial?.title ?? "",
    summary: initial?.summary ?? "",
    content: initial?.content ?? "",
    status: initial?.status ?? "DRAFT",
    featured: initial?.featured ?? false,
    evidenceLevel: initial?.evidenceLevel ?? "LEVEL_4_INVESTIGATIVE_REPORTING",
    claimStatus: initial?.claimStatus ?? "UNKNOWN",
    categoryId: initial?.categoryId ?? "",
  });
  const [tab, setTab] = React.useState<"write" | "preview">("write");
  const [busy, setBusy] = React.useState(false);
  const [msg, setMsg] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  function set<K extends keyof typeof form>(k: K, v: (typeof form)[K]) { setForm((f) => ({ ...f, [k]: v })); }

  async function save(statusOverride?: string) {
    setBusy(true); setError(null); setMsg(null);
    const payload = { ...form, status: statusOverride ?? form.status, categoryId: form.categoryId || null };
    const res = await fetch(initial?.id ? `/api/articles/${initial.id}` : "/api/articles", {
      method: initial?.id ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) { setError(data.error ?? "Save failed."); return; }
    setMsg("Saved.");
    if (!initial?.id && data.article?.id) router.push(`/admin/articles/${data.article.id}`);
    else router.refresh();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
      <div className="min-w-0 space-y-3">
        <input value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="Headline" className="w-full rounded-md border border-input bg-transparent px-3 py-2 font-serif text-xl font-bold outline-none focus-visible:ring-1 focus-visible:ring-ring" />
        <textarea value={form.summary} onChange={(e) => set("summary", e.target.value)} rows={2} placeholder="Summary / standfirst…" className="w-full resize-y rounded-md border border-input bg-transparent px-3 py-2 text-sm" />

        <div className="flex items-center gap-1 border-b">
          <button onClick={() => setTab("write")} className={`flex items-center gap-1 border-b-2 px-3 py-1.5 text-sm ${tab === "write" ? "border-accent font-medium" : "border-transparent text-muted-foreground"}`}><Pencil className="h-3.5 w-3.5" /> Write</button>
          <button onClick={() => setTab("preview")} className={`flex items-center gap-1 border-b-2 px-3 py-1.5 text-sm ${tab === "preview" ? "border-accent font-medium" : "border-transparent text-muted-foreground"}`}><Eye className="h-3.5 w-3.5" /> Preview</button>
        </div>
        {tab === "write" ? (
          <textarea value={form.content} onChange={(e) => set("content", e.target.value)} rows={22} placeholder="Write in Markdown… (# heading, **bold**, - list, > quote, [link](url))" className="w-full resize-y rounded-md border border-input bg-transparent px-3 py-2 font-mono text-sm" />
        ) : (
          <div className="min-h-[400px] rounded-md border p-4">{form.content ? <Markdown content={form.content} /> : <p className="text-sm text-muted-foreground">Nothing to preview.</p>}</div>
        )}
      </div>

      <aside className="space-y-4">
        <div className="space-y-3 rounded-lg border p-4">
          <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Publish</div>
          <div className="text-sm">Status: <span className="font-semibold">{form.status}</span></div>
          <div className="flex flex-col gap-2">
            <Button onClick={() => save()} disabled={busy || !form.title || !form.content} variant="outline">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save draft</Button>
            <Button onClick={() => save("PUBLISHED")} disabled={busy || !form.title || !form.content} variant="accent"><Send className="h-4 w-4" /> Publish</Button>
            {initial?.id && <Button onClick={() => save("ARCHIVED")} disabled={busy} variant="ghost"><Archive className="h-4 w-4" /> Archive</Button>}
          </div>
          {initial?.slug && form.status === "PUBLISHED" && (
            <Link href={`/articles/${initial.slug}`} className="inline-flex items-center gap-1 text-xs text-accent hover:underline">View live <ExternalLink className="h-3 w-3" /></Link>
          )}
          {msg && <p className="text-xs text-emerald-600">{msg}</p>}
          {error && <p className="text-xs text-destructive">{error}</p>}
        </div>

        <div className="space-y-3 rounded-lg border p-4">
          <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Classification</div>
          <label className="block text-xs text-muted-foreground">Evidence level
            <select value={form.evidenceLevel} onChange={(e) => set("evidenceLevel", e.target.value)} className="mt-1 h-9 w-full rounded-md border border-input bg-transparent px-2 text-sm text-foreground">
              {EVIDENCE_LEVEL_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </label>
          <label className="block text-xs text-muted-foreground">Claim status
            <select value={form.claimStatus} onChange={(e) => set("claimStatus", e.target.value)} className="mt-1 h-9 w-full rounded-md border border-input bg-transparent px-2 text-sm text-foreground">
              {CLAIM_STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </label>
          <label className="block text-xs text-muted-foreground">Category
            <select value={form.categoryId} onChange={(e) => set("categoryId", e.target.value)} className="mt-1 h-9 w-full rounded-md border border-input bg-transparent px-2 text-sm text-foreground">
              <option value="">None</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.featured} onChange={(e) => set("featured", e.target.checked)} /> Featured</label>
        </div>
      </aside>
    </div>
  );
}
