import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getEntityNetwork } from "@/lib/graph";
import { NetworkGraph } from "@/components/network-graph";
import { ClaimStatusBadge } from "@/components/classification";
import { Separator } from "@/components/ui/separator";
import { Building2, Users, CalendarClock } from "lucide-react";

async function getOrg(slug: string) {
  try {
    return await prisma.organization.findUnique({
      where: { slug },
      include: {
        events: { include: { event: true }, orderBy: { event: { year: "desc" } } },
        people: { include: { person: true } },
        articles: { include: { article: true } },
      },
    });
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const o = await getOrg(slug);
  return o ? { title: o.name, description: o.description ?? undefined } : { title: "Organization not found" };
}

export default async function OrganizationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const org = await getOrg(slug);
  if (!org) notFound();
  const network = await getEntityNetwork("ORGANIZATION", org.id);

  return (
    <div className="container max-w-6xl py-8">
      <header className="mb-6">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-accent">
          <Building2 className="h-4 w-4" /> {org.type.replace(/_/g, " ")}
          {org.foundedYear ? ` · est. ${org.foundedYear}` : ""}
        </div>
        <h1 className="mt-1 font-serif text-3xl font-bold tracking-tight">{org.name}</h1>
        {org.description && <p className="mt-2 max-w-3xl text-muted-foreground">{org.description}</p>}
      </header>

      <Separator className="mb-8" />

      <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0">
          <section>
            <h2 className="mb-4 flex items-center gap-2 font-serif text-xl font-bold"><CalendarClock className="h-5 w-5" /> Related Events</h2>
            {org.events.length === 0 ? (
              <p className="text-sm text-muted-foreground">No linked events.</p>
            ) : (
              <ul className="space-y-3">
                {org.events.map(({ event, role }) => (
                  <li key={event.id} className="rounded-lg border p-4">
                    <div className="flex items-start justify-between gap-3">
                      <Link href={`/events/${event.slug}`} className="font-serif font-bold hover:text-accent">{event.title}</Link>
                      <span className="shrink-0 text-xs text-muted-foreground">{event.year}</span>
                    </div>
                    {role && <p className="mt-1 text-xs text-muted-foreground">Role: {role}</p>}
                    <div className="mt-2"><ClaimStatusBadge status={event.claimStatus} /></div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="mt-10">
            <h2 className="mb-4 font-serif text-xl font-bold">Relationships</h2>
            <NetworkGraph graph={network} height={440} />
          </section>
        </div>

        <aside className="space-y-6">
          <div className="rounded-lg border p-4">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground"><Users className="h-4 w-4" /> Related People</h3>
            {org.people.length === 0 ? (
              <p className="text-sm text-muted-foreground">None linked.</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {org.people.map(({ person, role }) => (
                  <li key={person.id}>
                    <Link href={`/people/${person.slug}`} className="font-medium hover:text-accent">{person.name}</Link>
                    {role && <span className="block text-xs text-muted-foreground">{role}</span>}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {org.articles.length > 0 && (
            <div className="rounded-lg border p-4">
              <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Articles</h3>
              <ul className="space-y-2 text-sm">
                {org.articles.map(({ article }) => (
                  <li key={article.id}>
                    <Link href={`/articles/${article.slug}`} className="font-medium hover:text-accent">{article.title}</Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
