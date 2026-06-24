import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { Markdown } from "@/components/markdown";
import { SourcesList } from "@/components/sources-list";
import { ClassificationPanel } from "@/components/classification";
import { Separator } from "@/components/ui/separator";
import { formatDate } from "@/lib/utils";
import { Clock, ChevronRight } from "lucide-react";

async function getArticle(slug: string) {
  try {
    return await prisma.article.findUnique({
      where: { slug },
      include: {
        author: true,
        category: true,
        tags: { include: { tag: true } },
        sources: true,
        people: { include: { person: true } },
        organizations: { include: { organization: true } },
        events: { include: { event: true } },
      },
    });
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const a = await getArticle(slug);
  return a ? { title: a.title, description: a.summary ?? undefined } : { title: "Article not found" };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article || article.status !== "PUBLISHED") notFound();

  return (
    <article className="container max-w-4xl py-8">
      <nav className="mb-4 flex items-center gap-1 text-xs text-muted-foreground">
        <Link href="/articles" className="hover:text-foreground">Articles</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-foreground">{article.category?.name ?? "Article"}</span>
      </nav>

      <header className="mb-6">
        {article.category && <div className="text-xs font-semibold uppercase tracking-wide text-accent">{article.category.name}</div>}
        <h1 className="mt-1 font-serif text-4xl font-bold leading-tight tracking-tight text-balance">{article.title}</h1>
        {article.summary && <p className="mt-3 text-lg text-muted-foreground">{article.summary}</p>}
        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          {article.author?.name && <span>By {article.author.name}</span>}
          <span>{formatDate(article.publicationDate)}</span>
          {article.readingMinutes && <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" />{article.readingMinutes} min read</span>}
        </div>
      </header>

      {article.featuredImage && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={article.featuredImage} alt="" className="mb-6 aspect-[16/8] w-full rounded-lg border object-cover" />
      )}

      <div className="mb-6">
        <ClassificationPanel evidenceLevel={article.evidenceLevel} claimStatus={article.claimStatus} reliabilityScore={70} />
      </div>

      <Separator className="mb-6" />

      <Markdown content={article.content} className="prose-archive" />

      {article.tags.length > 0 && (
        <div className="mt-8 flex flex-wrap gap-2">
          {article.tags.map(({ tag }) => (
            <span key={tag.id} className="rounded-full bg-secondary px-2 py-0.5 text-xs">#{tag.name}</span>
          ))}
        </div>
      )}

      {(article.people.length > 0 || article.organizations.length > 0 || article.events.length > 0) && (
        <section className="mt-10">
          <h2 className="section-rule font-serif text-lg font-bold">Mentioned in this article</h2>
          <div className="grid gap-2 sm:grid-cols-3 text-sm">
            <LinkList title="People" items={article.people.map((p) => ({ label: p.person.name, href: `/people/${p.person.slug}` }))} />
            <LinkList title="Organizations" items={article.organizations.map((o) => ({ label: o.organization.name, href: `/organizations/${o.organization.slug}` }))} />
            <LinkList title="Events" items={article.events.map((e) => ({ label: e.event.title, href: `/events/${e.event.slug}` }))} />
          </div>
        </section>
      )}

      <section className="mt-10">
        <h2 className="mb-4 font-serif text-lg font-bold">Sources</h2>
        <SourcesList sources={article.sources} />
      </section>
    </article>
  );
}

function LinkList({ title, items }: { title: string; items: { label: string; href: string }[] }) {
  if (!items.length) return null;
  return (
    <div className="rounded-lg border p-3">
      <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{title}</div>
      <ul className="space-y-1">
        {items.map((it) => (
          <li key={it.href}><Link href={it.href} className="hover:text-accent">{it.label}</Link></li>
        ))}
      </ul>
    </div>
  );
}
