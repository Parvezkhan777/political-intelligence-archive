import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import type { EventCategory, StatCategory } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { Markdown } from "@/components/markdown";
import { ClassificationPanel, EvidenceBadge, ClaimStatusBadge } from "@/components/classification";
import { SourcesList } from "@/components/sources-list";
import { EntityTimeline } from "@/components/entity-timeline";
import { MetricCard } from "@/components/charts/metric-card";
import { Separator } from "@/components/ui/separator";
import { EventCard } from "@/components/event-card";
import { formatDate } from "@/lib/utils";
import { ChevronRight, MapPin, Users, Building2, BookMarked } from "lucide-react";

const CATEGORY_TO_STAT: Partial<Record<EventCategory, StatCategory>> = {
  CORRUPTION: "GOVERNANCE",
  SCAM: "GOVERNANCE",
  GOVERNANCE: "GOVERNANCE",
  ECONOMY: "ECONOMY",
  INFRASTRUCTURE: "INFRASTRUCTURE",
  LAW_AND_ORDER: "CRIME",
  ELECTORAL: "ELECTIONS",
  COMMUNAL_VIOLENCE: "CRIME",
};

async function getEvent(slug: string) {
  try {
    return await prisma.event.findUnique({
      where: { slug },
      include: {
        state: true,
        people: { include: { person: true } },
        organizations: { include: { organization: true } },
        sources: true,
        timeline: true,
        tags: { include: { tag: true } },
      },
    });
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEvent(slug);
  if (!event) return { title: "Event not found" };
  return { title: event.title, description: event.summary ?? undefined };
}

export default async function EventPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const event = await getEvent(slug);
  if (!event) notFound();

  const statCategory = CATEGORY_TO_STAT[event.category];
  const [related, relatedStats] = await Promise.all([
    prisma.event
      .findMany({
        where: { category: event.category, status: "PUBLISHED", NOT: { id: event.id } },
        take: 3,
        orderBy: { year: "desc" },
      })
      .catch(() => []),
    statCategory
      ? prisma.indicator
          .findMany({
            where: { category: statCategory, scope: "NATIONAL" },
            take: 3,
            include: { values: { where: { stateCode: null }, orderBy: { year: "asc" } } },
          })
          .catch(() => [])
      : Promise.resolve([]),
  ]);

  return (
    <article className="container max-w-6xl py-8">
      {/* Breadcrumb */}
      <nav className="mb-4 flex items-center gap-1 text-xs text-muted-foreground">
        <Link href="/events" className="hover:text-foreground">Events</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-foreground">{event.category.replace(/_/g, " ")}</span>
      </nav>

      {/* Header */}
      <header className="mb-6">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="rounded bg-secondary px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-secondary-foreground">
            {event.category.replace(/_/g, " ")}
            {event.subcategory ? ` · ${event.subcategory}` : ""}
          </span>
          <ClaimStatusBadge status={event.claimStatus} />
          <EvidenceBadge level={event.evidenceLevel} />
        </div>
        <h1 className="font-serif text-3xl font-bold leading-tight tracking-tight md:text-4xl text-balance">{event.title}</h1>
        {event.summary && <p className="mt-3 max-w-3xl text-lg text-muted-foreground">{event.summary}</p>}
        <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          <span>{event.date ? formatDate(event.date) : event.year}</span>
          {event.location && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-4 w-4" />
              {event.location}
              {event.state ? `, ${event.state.name}` : ""}
            </span>
          )}
        </div>
      </header>

      <Separator className="mb-8" />

      <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
        {/* Main column */}
        <div className="min-w-0">
          <section>
            <h2 className="font-serif text-xl font-bold">Background</h2>
            <Markdown content={event.background || event.description} className="mt-2" />
          </section>

          {event.timeline.length > 0 && (
            <section className="mt-10">
              <h2 className="mb-4 font-serif text-xl font-bold">Timeline</h2>
              <EntityTimeline entries={event.timeline} />
            </section>
          )}

          {event.currentStatusNote && (
            <section className="mt-10">
              <h2 className="font-serif text-xl font-bold">Current Status</h2>
              <div className="mt-2 rounded-lg border-l-4 border-accent bg-accent/5 p-4 text-sm">{event.currentStatusNote}</div>
            </section>
          )}

          <section className="mt-10">
            <h2 className="mb-4 flex items-center gap-2 font-serif text-xl font-bold">
              <BookMarked className="h-5 w-5" /> Sources
            </h2>
            <SourcesList sources={event.sources} />
          </section>

          {relatedStats.length > 0 && (
            <section className="mt-10">
              <h2 className="mb-4 font-serif text-xl font-bold">Related Statistics</h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {relatedStats.map((s) => (
                  <MetricCard
                    key={s.key}
                    indicator={{
                      key: s.key,
                      name: s.name,
                      unit: s.unit,
                      category: s.category,
                      higherIsBetter: s.higherIsBetter,
                      points: s.values.map((v) => ({ year: v.year, value: v.value })),
                    }}
                  />
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Sidebar */}
        <aside className="space-y-6">
          <ClassificationPanel
            evidenceLevel={event.evidenceLevel}
            claimStatus={event.claimStatus}
            reliabilityScore={event.reliabilityScore}
            legalStatus={event.legalStatus}
            investigationStatus={event.investigationStatus}
          />

          {event.people.length > 0 && (
            <div className="rounded-lg border p-4">
              <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                <Users className="h-4 w-4" /> Key People
              </h3>
              <ul className="space-y-2">
                {event.people.map(({ person, role }) => (
                  <li key={person.id} className="text-sm">
                    <Link href={`/people/${person.slug}`} className="font-medium hover:text-accent">
                      {person.name}
                    </Link>
                    {role && <span className="block text-xs text-muted-foreground">{role}</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {event.organizations.length > 0 && (
            <div className="rounded-lg border p-4">
              <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                <Building2 className="h-4 w-4" /> Organizations
              </h3>
              <ul className="space-y-2">
                {event.organizations.map(({ organization, role }) => (
                  <li key={organization.id} className="text-sm">
                    <Link href={`/organizations/${organization.slug}`} className="font-medium hover:text-accent">
                      {organization.name}
                    </Link>
                    {role && <span className="block text-xs text-muted-foreground">{role}</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {event.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {event.tags.map(({ tag }) => (
                <span key={tag.id} className="rounded-full bg-secondary px-2 py-0.5 text-xs">#{tag.name}</span>
              ))}
            </div>
          )}
        </aside>
      </div>

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="section-rule font-serif text-xl font-bold">Related Events</h2>
          <div className="grid gap-3 md:grid-cols-3">
            {related.map((e) => (
              <EventCard key={e.id} event={e} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
