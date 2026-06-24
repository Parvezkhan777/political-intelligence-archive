"use client";

import * as React from "react";
import Link from "next/link";
import {
  Plus, Search, FolderPlus, Send, Loader2, Trash2, MessageSquare,
  Sparkles, Bot, User, FileStack, ExternalLink,
} from "lucide-react";
import { Markdown } from "@/components/markdown";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Folder = { id: string; name: string };
type Conversation = { id: string; title: string; folderId: string | null; updatedAt: string; folder?: Folder | null; _count?: { messages: number } };
type Message = { id: string; role: "USER" | "ASSISTANT" | "SYSTEM"; content: string };

const DRAFT_TYPES = [
  { value: "ARTICLE", label: "Article" },
  { value: "EVENT", label: "Event" },
  { value: "PERSON", label: "Profile (person)" },
  { value: "ORGANIZATION", label: "Organization" },
  { value: "TIMELINE", label: "Timeline" },
  { value: "RELATIONSHIP_MAP", label: "Relationship map" },
] as const;

const EXAMPLES = [
  "Create an article on the 2G Spectrum case.",
  "Add a profile for Nitin Gadkari.",
  "Create a timeline of major telecom policy decisions.",
  "Summarize a Supreme Court judgment on electoral bonds.",
];

export function AICommandCenter() {
  const [conversations, setConversations] = React.useState<Conversation[]>([]);
  const [folders, setFolders] = React.useState<Folder[]>([]);
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const [messages, setMessages] = React.useState<Message[]>([]);
  const [input, setInput] = React.useState("");
  const [sending, setSending] = React.useState(false);
  const [searchQ, setSearchQ] = React.useState("");
  const [folderFilter, setFolderFilter] = React.useState<string | null>(null);
  const [mode, setMode] = React.useState<"chat" | "generate">("chat");
  const scrollRef = React.useRef<HTMLDivElement>(null);

  // generate mode
  const [genType, setGenType] = React.useState<string>("ARTICLE");
  const [genInstruction, setGenInstruction] = React.useState("");
  const [genLoading, setGenLoading] = React.useState(false);
  const [genResult, setGenResult] = React.useState<{ id: string; title: string; valid: boolean } | null>(null);
  const [genError, setGenError] = React.useState<string | null>(null);

  const loadConversations = React.useCallback(async (q = "") => {
    const res = await fetch(`/api/conversations${q ? `?q=${encodeURIComponent(q)}` : ""}`);
    if (!res.ok) return;
    const data = await res.json();
    setConversations(data.conversations ?? []);
    setFolders(data.folders ?? []);
  }, []);

  React.useEffect(() => { loadConversations(); }, [loadConversations]);
  React.useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" }); }, [messages]);

  async function selectConversation(id: string) {
    setActiveId(id);
    setMode("chat");
    const res = await fetch(`/api/conversations/${id}`);
    if (res.ok) {
      const data = await res.json();
      setMessages(data.conversation?.messages ?? []);
    }
  }

  function newConversation() {
    setActiveId(null);
    setMessages([]);
    setMode("chat");
  }

  async function sendMessage(text?: string) {
    const content = (text ?? input).trim();
    if (!content || sending) return;
    setSending(true);
    setInput("");
    setMessages((m) => [...m, { id: `tmp-${Date.now()}`, role: "USER", content }]);
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId: activeId ?? undefined, content }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessages((m) => [...m, { id: `err-${Date.now()}`, role: "ASSISTANT", content: `⚠️ ${data.error ?? "Request failed."}` }]);
      } else {
        setActiveId(data.conversationId);
        setMessages((m) => [...m, data.message]);
        loadConversations(searchQ);
      }
    } catch (e) {
      setMessages((m) => [...m, { id: `err-${Date.now()}`, role: "ASSISTANT", content: `⚠️ ${(e as Error).message}` }]);
    } finally {
      setSending(false);
    }
  }

  async function createFolder() {
    const name = prompt("Folder name");
    if (!name) return;
    const res = await fetch("/api/folders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name }) });
    if (res.ok) loadConversations(searchQ);
  }

  async function deleteConversation(id: string) {
    if (!confirm("Delete this conversation?")) return;
    await fetch(`/api/conversations/${id}`, { method: "DELETE" });
    if (activeId === id) newConversation();
    loadConversations(searchQ);
  }

  async function runGenerate() {
    if (!genInstruction.trim() || genLoading) return;
    setGenLoading(true);
    setGenError(null);
    setGenResult(null);
    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: genType, instruction: genInstruction, conversationId: activeId ?? undefined }),
      });
      const data = await res.json();
      if (!res.ok) setGenError(data.error ?? "Generation failed.");
      else setGenResult({ id: data.draft.id, title: data.draft.title, valid: data.valid });
    } catch (e) {
      setGenError((e as Error).message);
    } finally {
      setGenLoading(false);
    }
  }

  const visibleConversations = conversations.filter((c) => (folderFilter ? c.folderId === folderFilter : true));

  return (
    <div className="grid h-[calc(100vh-9rem)] grid-cols-1 gap-4 lg:grid-cols-[280px_1fr]">
      {/* Sidebar */}
      <aside className="flex min-h-0 flex-col rounded-lg border bg-card">
        <div className="space-y-2 border-b p-3">
          <Button onClick={newConversation} className="w-full" variant="accent"><Plus className="h-4 w-4" /> New conversation</Button>
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              value={searchQ}
              onChange={(e) => { setSearchQ(e.target.value); loadConversations(e.target.value); }}
              placeholder="Search conversations…"
              className="h-8 w-full rounded-md border border-input bg-transparent pl-8 pr-2 text-sm outline-none focus-visible:ring-1 focus-visible:ring-ring"
            />
          </div>
          <div className="flex flex-wrap gap-1">
            <button onClick={() => setFolderFilter(null)} className={cn("rounded-full border px-2 py-0.5 text-[11px]", !folderFilter && "border-accent bg-accent/10")}>All</button>
            {folders.map((f) => (
              <button key={f.id} onClick={() => setFolderFilter(f.id)} className={cn("rounded-full border px-2 py-0.5 text-[11px]", folderFilter === f.id && "border-accent bg-accent/10")}>{f.name}</button>
            ))}
            <button onClick={createFolder} title="New folder" className="rounded-full border px-2 py-0.5 text-[11px] text-muted-foreground hover:text-foreground"><FolderPlus className="h-3 w-3" /></button>
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-2">
          {visibleConversations.length === 0 ? (
            <p className="p-3 text-xs text-muted-foreground">No conversations yet.</p>
          ) : (
            visibleConversations.map((c) => (
              <div key={c.id} className={cn("group flex items-center gap-1 rounded-md px-2 py-1.5 text-sm hover:bg-accent/10", activeId === c.id && "bg-accent/10")}>
                <button onClick={() => selectConversation(c.id)} className="flex min-w-0 flex-1 items-center gap-2 text-left">
                  <MessageSquare className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                  <span className="truncate">{c.title}</span>
                </button>
                <button onClick={() => deleteConversation(c.id)} className="opacity-0 transition-opacity group-hover:opacity-100"><Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" /></button>
              </div>
            ))
          )}
        </div>
      </aside>

      {/* Main */}
      <section className="flex min-h-0 flex-col rounded-lg border bg-card">
        <div className="flex items-center gap-1 border-b p-2">
          <Button size="sm" variant={mode === "chat" ? "secondary" : "ghost"} onClick={() => setMode("chat")}><Bot className="h-4 w-4" /> Chat</Button>
          <Button size="sm" variant={mode === "generate" ? "secondary" : "ghost"} onClick={() => setMode("generate")}><Sparkles className="h-4 w-4" /> Knowledge entry → draft</Button>
          <Link href="/admin/drafts" className="ml-auto inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"><FileStack className="h-3.5 w-3.5" /> Review drafts</Link>
        </div>

        {mode === "chat" ? (
          <>
            <div ref={scrollRef} className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
              {messages.length === 0 ? (
                <div className="mx-auto max-w-md py-10 text-center">
                  <Bot className="mx-auto mb-3 h-8 w-8 text-accent" />
                  <h3 className="font-serif text-lg font-bold">Research assistant</h3>
                  <p className="mt-1 text-sm text-muted-foreground">Neutral, source-driven, classifies every claim. Try:</p>
                  <div className="mt-3 grid gap-2">
                    {EXAMPLES.map((ex) => (
                      <button key={ex} onClick={() => sendMessage(ex)} className="rounded-md border bg-background px-3 py-2 text-left text-sm hover:border-accent/40">{ex}</button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((m) => (
                  <div key={m.id} className={cn("flex gap-3", m.role === "USER" && "flex-row-reverse")}>
                    <div className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-full", m.role === "USER" ? "bg-primary text-primary-foreground" : "bg-accent/15 text-accent")}>
                      {m.role === "USER" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                    </div>
                    <div className={cn("max-w-[80%] rounded-lg px-3 py-2 text-sm", m.role === "USER" ? "bg-primary text-primary-foreground" : "border bg-background")}>
                      {m.role === "USER" ? <p className="whitespace-pre-wrap">{m.content}</p> : <Markdown content={m.content} />}
                    </div>
                  </div>
                ))
              )}
              {sending && <div className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Thinking…</div>}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); sendMessage(); }} className="border-t p-3">
              <div className="flex items-end gap-2">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                  rows={1}
                  placeholder="Ask anything — Enter to send, Shift+Enter for newline"
                  className="max-h-40 min-h-[40px] flex-1 resize-none rounded-md border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:ring-1 focus-visible:ring-ring"
                />
                <Button type="submit" disabled={sending || !input.trim()}>{sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}</Button>
              </div>
            </form>
          </>
        ) : (
          <div className="min-h-0 flex-1 overflow-y-auto p-5">
            <h3 className="font-serif text-lg font-bold">Convert natural language into a structured draft</h3>
            <p className="mt-1 text-sm text-muted-foreground">The AI returns a structured draft. Nothing is published until an admin approves it.</p>
            <div className="mt-4 space-y-3">
              <div className="flex flex-wrap gap-2">
                {DRAFT_TYPES.map((t) => (
                  <button key={t.value} onClick={() => setGenType(t.value)} className={cn("rounded-full border px-3 py-1 text-xs font-medium", genType === t.value ? "border-accent bg-accent text-accent-foreground" : "hover:bg-accent/10")}>{t.label}</button>
                ))}
              </div>
              <textarea
                value={genInstruction}
                onChange={(e) => setGenInstruction(e.target.value)}
                rows={4}
                placeholder='e.g. "Create an article on the 2G Spectrum case." or "Add a profile for Nitin Gadkari."'
                className="w-full resize-y rounded-md border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:ring-1 focus-visible:ring-ring"
              />
              <Button onClick={runGenerate} disabled={genLoading || !genInstruction.trim()} variant="accent">
                {genLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} Generate draft
              </Button>

              {genError && <p className="rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">{genError}</p>}
              {genResult && (
                <div className="rounded-md border border-emerald-500/40 bg-emerald-500/5 p-4">
                  <p className="text-sm font-medium">Draft created: “{genResult.title}”</p>
                  <p className="mt-1 text-xs text-muted-foreground">{genResult.valid ? "Schema-valid." : "Needs review — output did not fully match the schema."}</p>
                  <Link href="/admin/drafts" className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline">
                    Review & approve <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
