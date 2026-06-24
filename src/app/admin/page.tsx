import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { FileText, Users, Building2, Sparkles, ClipboardCheck, ScrollText, BarChart3 } from "lucide-react";

export const metadata: Metadata = { title: "Admin Overview" };
export const dynamic = "force-dynamic";

async function safeCounts() {
  try {
    const [events, people, orgs, articles, pendingDrafts, prompts, indicators] = await Promise.all([
      prisma.event.count(),
      prisma.person.count(),
      prisma.organization.count(),
      prisma.article.count(),
      prisma.draft.count({ where: { status: "PENDING" } }),
      prisma.prompt.count(),
      prisma.indicator.count(),
    ]);
    const recentAudit = await prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 8, include: { user: true } });
    return { events, people, orgs, articles, pendingDrafts, prompts, indicators, recentAudit };
  } catch {
    return { events: 0, people: 0, orgs: 0, articles: 0, pendingDrafts: 0, prompts: 0, indicators: 0, recentAudit: [] as never[] };
  }
}

export default async function AdminOverview() {
  const c = await safeCounts();
  const cards = [
    { label: "Events", value: c.events, icon: FileText, href: "/events" },
    { label: "People", value: c.people, icon: Users, href: "/people" },
    { label: "Organizations", value: c.orgs, icon: Building2, href: "/organizations" },
    { label: "Articles", value: c.articles, icon: FileText, href: "/admin/articles" },
    { label: "Pending drafts", value: c.pendingDrafts, icon: ClipboardCheck, href: "/admin/drafts" },
    { label: "Prompts", value: c.prompts, icon: Sparkles, href: "/admin/prompts" },
    { label: "Indicators", value: c.indicators, icon: BarChart3, href: "/stats" },
  ];

  return (
    <div>
      <h1 className="mb-1 font-serif text-3xl font-bold tracking-tight">Overview</h1>
      <p className="mb-6 text-sm text-muted-foreground">Editorial control center. Nothing AI-generated is published without explicit approval.</p>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <Link key={card.label} href={card.href} className="group rounded-lg border bg-card p-4 transition-all hover:border-accent/40 hover:shadow-md">
            <card.icon className="h-5 w-5 text-muted-foreground group-hover:text-accent" />
            <div className="mt-2 text-2xl font-bold tabular-nums">{card.value}</div>
            <div className="text-xs text-muted-foreground">{card.label}</div>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div>
          <h2 className="mb-3 flex items-center gap-2 font-serif text-lg font-bold"><Sparkles className="h-4 w-4" /> Quick actions</h2>
          <div className="grid gap-2">
            <Action href="/admin/ai" title="AI Command Center" desc="Chat & generate structured drafts (ADMIN)." />
            <Action href="/admin/drafts" title="Review drafts" desc={`${c.pendingDrafts} awaiting approval.`} />
            <Action href="/admin/articles" title="Write an article" desc="Newsroom editor with publishing workflow." />
            <Action href="/admin/import-export" title="Import / Export" desc="CSV · JSON · Markdown." />
          </div>
        </div>

        <div>
          <h2 className="mb-3 flex items-center gap-2 font-serif text-lg font-bold"><ScrollText className="h-4 w-4" /> Recent activity</h2>
          {c.recentAudit.length === 0 ? (
            <p className="text-sm text-muted-foreground">No audit entries yet.</p>
          ) : (
            <ul className="space-y-2">
              {c.recentAudit.map((a) => (
                <li key={a.id} className="rounded-md border bg-card p-3 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium">{a.action}</span>
                    <span className="text-xs text-muted-foreground">{formatDate(a.createdAt)}</span>
                  </div>
                  <p className="text-muted-foreground">{a.summary}</p>
                  {a.user?.email && <p className="text-xs text-muted-foreground">{a.user.email}</p>}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function Action({ href, title, desc }: { href: string; title: string; desc: string }) {
  return (
    <Link href={href} className="rounded-md border bg-card p-3 transition-colors hover:border-accent/40">
      <div className="font-medium">{title}</div>
      <div className="text-xs text-muted-foreground">{desc}</div>
    </Link>
  );
}
