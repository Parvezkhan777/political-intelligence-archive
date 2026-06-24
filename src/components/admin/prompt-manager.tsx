"use client";

import * as React from "react";
import { Plus, Copy, Trash2, Loader2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Prompt = { id: string; title: string; category: string; body: string; description: string | null };

const CATEGORIES = [
  "RESEARCH", "TIMELINE", "PROFILE_CREATION", "RELATIONSHIP_ANALYSIS", "STATISTICS_ANALYSIS", "ARTICLE_GENERATION",
] as const;

const label = (c: string) => c.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (m) => m.toUpperCase());

export function PromptManager() {
  const [prompts, setPrompts] = React.useState<Prompt[]>([]);
  const [filter, setFilter] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState<string | null>(null);
  const [open, setOpen] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [form, setForm] = React.useState({ title: "", category: "RESEARCH", description: "", body: "" });

  const load = React.useCallback(async () => {
    const res = await fetch("/api/prompts");
    if (res.ok) setPrompts((await res.json()).prompts ?? []);
  }, []);
  React.useEffect(() => { load(); }, [load]);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const res = await fetch("/api/prompts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    setSaving(false);
    if (res.ok) { setForm({ title: "", category: "RESEARCH", description: "", body: "" }); setOpen(false); load(); }
  }
  async function remove(id: string) {
    if (!confirm("Delete this prompt?")) return;
    await fetch(`/api/prompts/${id}`, { method: "DELETE" });
    load();
  }
  function copy(p: Prompt) {
    navigator.clipboard.writeText(p.body);
    setCopied(p.id);
    setTimeout(() => setCopied(null), 1500);
  }

  const visible = prompts.filter((p) => (filter ? p.category === filter : true));

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <button onClick={() => setFilter(null)} className={cn("rounded-full border px-3 py-1 text-xs font-medium", !filter && "border-accent bg-accent/10")}>All</button>
        {CATEGORIES.map((c) => (
          <button key={c} onClick={() => setFilter(c)} className={cn("rounded-full border px-3 py-1 text-xs font-medium", filter === c && "border-accent bg-accent/10")}>{label(c)}</button>
        ))}
        <Button onClick={() => setOpen((v) => !v)} size="sm" variant="accent" className="ml-auto"><Plus className="h-4 w-4" /> New prompt</Button>
      </div>

      {open && (
        <form onSubmit={create} className="mb-6 grid gap-3 rounded-lg border bg-card p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Title" className="h-9 rounded-md border border-input bg-transparent px-3 text-sm" />
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="h-9 rounded-md border border-input bg-transparent px-2 text-sm">
              {CATEGORIES.map((c) => <option key={c} value={c}>{label(c)}</option>)}
            </select>
          </div>
          <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Short description (optional)" className="h-9 rounded-md border border-input bg-transparent px-3 text-sm" />
          <textarea required value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} rows={4} placeholder="Prompt body…" className="resize-y rounded-md border border-input bg-transparent px-3 py-2 text-sm" />
          <div className="flex gap-2">
            <Button type="submit" disabled={saving}>{saving && <Loader2 className="h-4 w-4 animate-spin" />} Save prompt</Button>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
          </div>
        </form>
      )}

      {visible.length === 0 ? (
        <p className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">No prompts in this category.</p>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {visible.map((p) => (
            <div key={p.id} className="flex flex-col rounded-lg border bg-card p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-accent">{label(p.category)}</span>
                  <h3 className="font-serif font-bold">{p.title}</h3>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => copy(p)} title="Copy" className="rounded p-1.5 hover:bg-accent/10">{copied === p.id ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}</button>
                  <button onClick={() => remove(p.id)} title="Delete" className="rounded p-1.5 hover:bg-accent/10"><Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" /></button>
                </div>
              </div>
              {p.description && <p className="mt-1 text-xs text-muted-foreground">{p.description}</p>}
              <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap rounded-md bg-muted/40 p-2 text-xs">{p.body}</pre>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
