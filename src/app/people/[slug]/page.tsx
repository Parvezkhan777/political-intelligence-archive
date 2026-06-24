import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getEntityNetwork } from "@/lib/graph";
import { Markdown } from "@/components/markdown";
import { NetworkGraph } from "@/components/network-graph";
import { ClaimStatusBadge, EvidenceBadge } from "@/components/classification";
import { Separator } from "@/components/ui/separator";
import { formatDate } from "@/lib/utils";
import { Building2, Newspaper, CalendarClock, User } from "lucide-react";

async function getPerson(slug: string) {
  try {
    return await prisma.person.findUnique({
      where: { slug },
      include: {
        state: true,
        events: { include: { event: true }, orderBy: { event: { year: "desc" } } },
        organizations: { include: { organization: true } },
        articles: { include: { article: true } },
        sources: true,
      },
    });
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = await getPerson(slug);
  return p ? { title: p.name, description: p.biography ?? undefined } : { title: "Person not found" };
}

export default async function PersonPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const person = await getPerson(slug);
  if (!person) notFound();
  const network = await getEntityNetwork("PERSON", person.id);

  return (
    <div className="container max-w-6xl py-8">
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-secondary text-2xl font-bold text-secondary-foreground">
          {person.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={person.imageUrl} alt={person.name} className="h-20 w-20 rounded-full object-cover" />
          ) : (
            person.name.split(" ").map((n) => n[0]).slice(0, 2).join("")
          )}
        </div>
        <div>
          <h1 className="font-serif text-3xl font-bold tracking-tight">{person.name}</h1>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            {person.party && <span className="rounded bg-secondary px-2 py-0.5 font-medium text-secondary-foreground">{person.party}</span>}
            {person.position && <span>{person.position}</span>}
            {person.state && <span>· {person.state.name}</span>}
          </div>
          {person.currentStatus && <p className="mt-1 text-sm">Status: <span className="font-medium">{person.currentStatus}</span></p>}
        </div>
      </header>

      <Separator className="mb-8" />

      <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0">
          {person.biography && (
            <section>
              <h2 className="flex items-center gap-2 font-serif text-xl font-bold"><User className="h-5 w-5" /> Biography</h2>
              <Markdown content={person.biography} className="mt-2" />
            </section>
          )}

          <section className="mt-10">
            <h2 className="mb-4 flex items-center gap-2 font-serif text-xl font-bold"><CalendarClock className="h-5 w-5" /> Related Events</h2>
            {person.events.length === 0 ? (
              <p className="text-sm text-muted-foreground">No linked events.</p>
            ) : (
              <ul className="space-y-3">
                {person.events.map(({ event, role }) => (
                  <li key={event.id} className="rounded-lg border p-4">
                    <div className="flex items-start justify-between gap-3">
                      <Link href={`/events/${event.slug}`} className="font-serif font-bold hover:text-accent">{event.title}</Link>
                      <span className="shrink-0 text-xs text-muted-foreground">{event.year}</span>
                    </div>
                    {role && <p className="mt-1 text-xs text-muted-foreground">Role: {role}</p>}
                    <div className="mt-2 flex flex-wrap gap-2">
                      <ClaimStatusBadge status={event.claimStatus} />
                      <EvidenceBadge level={event.evidenceLevel} showIcon={false} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="mt-10">
            <h2 className="mb-4 font-serif text-xl font-bold">Relationship Network</h2>
            <NetworkGraph graph={network} height={460} />
          </section>
        </div>

        <aside className="space-y-6">
          <div className="rounded-lg border p-4">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              <Building2 className="h-4 w-4" /> Organizations
            </h3>
            {person.organizations.length === 0 ? (
              <p className="text-sm text-muted-foreground">None linked.</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {person.organizations.map(({ organization, role }) => (
                  <li key={organization.id}>
                    <Link href={`/organizations/${organization.slug}`} className="font-medium hover:text-accent">{organization.name}</Link>
                    {role && <span className="block text-xs text-muted-foreground">{role}</span>}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-lg border p-4">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              <Newspaper className="h-4 w-4" /> Associated Articles
            </h3>
            {person.articles.length === 0 ? (
              <p className="text-sm text-muted-foreground">None linked.</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {person.articles.map(({ article }) => (
                  <li key={article.id}>
                    <Link href={`/articles/${article.slug}`} className="font-medium hover:text-accent">{article.title}</Link>
                    <span className="block text-xs text-muted-foreground">{formatDate(article.publicationDate)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
