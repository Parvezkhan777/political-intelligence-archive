import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { SectionHeading } from "@/components/section-heading";
import { ClaimStatusBadge, EvidenceBadge } from "@/components/classification";
import { formatDate } from "@/lib/utils";
import { Clock } from "lucide-react";

export const metadata: Metadata = { title: "Articles" };
export const dynamic = "force-dynamic";

export default async function ArticlesPage() {
  const articles = await prisma.article
    .findMany({ where: { status: "PUBLISHED" }, orderBy: { publicationDate: "desc" }, take: 60, include: { author: true, category: true } })
    .catch(() => []);

  return (
    <div className="container py-8">
      <SectionHeading kicker="Newsroom" title="Articles & Investigations" description="Editorial pieces, every claim classified by evidence and status." />

      {articles.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">No published articles yet.</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((a) => (
            <Link key={a.id} href={`/articles/${a.slug}`} className="group flex flex-col rounded-lg border bg-card p-5 shadow-sm transition-all hover:border-accent/40 hover:shadow-md">
              {a.category && <span className="text-[10px] font-semibold uppercase tracking-wide text-accent">{a.category.name}</span>}
              <h3 className="mt-1 font-serif text-lg font-bold leading-snug group-hover:text-accent">{a.title}</h3>
              {a.summary && <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{a.summary}</p>}
              <div className="mt-auto pt-4">
                <div className="flex flex-wrap items-center gap-2">
                  <ClaimStatusBadge status={a.claimStatus} />
                  <EvidenceBadge level={a.evidenceLevel} showIcon={false} />
                </div>
                <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
                  <span>{formatDate(a.publicationDate)}</span>
                  {a.readingMinutes && <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" />{a.readingMinutes} min</span>}
                  {a.author?.name && <span>· {a.author.name}</span>}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
