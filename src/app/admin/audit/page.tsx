import type { Metadata } from "next";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Audit Log" };
export const dynamic = "force-dynamic";

const ACTIONS = ["CREATE", "UPDATE", "DELETE", "APPROVE", "REJECT", "PUBLISH", "ARCHIVE", "LOGIN", "AI_GENERATE", "IMPORT", "EXPORT"];

const ACTION_STYLE: Record<string, string> = {
  PUBLISH: "bg-emerald-600 text-white",
  APPROVE: "bg-teal-600 text-white",
  AI_GENERATE: "bg-indigo-600 text-white",
  IMPORT: "bg-sky-600 text-white",
  EXPORT: "bg-sky-600 text-white",
  REJECT: "bg-zinc-500 text-white",
  DELETE: "bg-red-700 text-white",
};

export default async function AuditPage({ searchParams }: { searchParams: Promise<{ action?: string }> }) {
  const { action } = await searchParams;
  const where: Prisma.AuditLogWhereInput = action ? { action: action as never } : {};
  const logs = await prisma.auditLog.findMany({ where, orderBy: { createdAt: "desc" }, take: 200, include: { user: true } }).catch(() => []);

  return (
    <div>
      <h1 className="mb-1 font-serif text-2xl font-bold tracking-tight">Audit Log</h1>
      <p className="mb-4 text-sm text-muted-foreground">Tracks AI-generated entries, edits, approvals, deletions, imports/exports, and publication history.</p>

      <form method="get" className="mb-4 flex flex-wrap gap-2">
        <a href="/admin/audit" className={cn("rounded-full border px-3 py-1 text-xs", !action && "border-accent bg-accent/10")}>All</a>
        {ACTIONS.map((a) => (
          <a key={a} href={`/admin/audit?action=${a}`} className={cn("rounded-full border px-3 py-1 text-xs", action === a && "border-accent bg-accent/10")}>{a}</a>
        ))}
      </form>

      {logs.length === 0 ? (
        <p className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">No audit entries.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-3 py-2">When</th>
                <th className="px-3 py-2">Action</th>
                <th className="px-3 py-2">Entity</th>
                <th className="px-3 py-2">Summary</th>
                <th className="px-3 py-2">User</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((l) => (
                <tr key={l.id} className="border-t align-top">
                  <td className="whitespace-nowrap px-3 py-2 text-xs text-muted-foreground">{l.createdAt.toLocaleString()}</td>
                  <td className="px-3 py-2"><span className={cn("rounded px-1.5 py-0.5 text-[10px] font-semibold", ACTION_STYLE[l.action] ?? "bg-secondary text-secondary-foreground")}>{l.action}</span></td>
                  <td className="px-3 py-2 text-xs">{l.entityType}{l.entityId ? <span className="block text-muted-foreground">{l.entityId.slice(0, 10)}…</span> : null}</td>
                  <td className="px-3 py-2">{l.summary}</td>
                  <td className="px-3 py-2 text-xs text-muted-foreground">{l.user?.email ?? "system"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
