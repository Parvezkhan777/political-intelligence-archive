/**
 * Turn an APPROVED draft into live database records.
 *
 * This is the only path by which AI-generated content becomes published.
 * Every payload is re-validated with zod before anything is written.
 */
import type { Draft } from "@prisma/client";
import { DraftType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";
import {
  eventDraftSchema,
  personDraftSchema,
  organizationDraftSchema,
  articleDraftSchema,
  timelineDraftSchema,
  relationshipMapDraftSchema,
} from "@/lib/schemas";

export type MaterializeResult = { entityType: string; entityId: string; href: string };

async function uniqueSlug(base: string, model: "event" | "person" | "organization" | "article"): Promise<string> {
  const root = slugify(base) || "entry";
  // @ts-expect-error dynamic model access
  const existing = await prisma[model].findUnique({ where: { slug: root } }).catch(() => null);
  if (!existing) return root;
  return `${root}-${Date.now().toString(36).slice(-4)}`;
}

function parseDate(s?: string): Date | undefined {
  if (!s) return undefined;
  const d = new Date(s);
  return isNaN(d.getTime()) ? undefined : d;
}

async function stateExists(code?: string): Promise<string | undefined> {
  if (!code) return undefined;
  const s = await prisma.state.findUnique({ where: { code: code.toUpperCase() } }).catch(() => null);
  return s?.code;
}

async function getOrCreatePerson(name: string): Promise<string> {
  const found = await prisma.person.findFirst({ where: { name: { equals: name, mode: "insensitive" } } });
  if (found) return found.id;
  const slug = await uniqueSlug(name, "person");
  const p = await prisma.person.create({ data: { name, slug } });
  return p.id;
}

async function getOrCreateOrg(name: string): Promise<string> {
  const found = await prisma.organization.findFirst({ where: { name: { equals: name, mode: "insensitive" } } });
  if (found) return found.id;
  const slug = await uniqueSlug(name, "organization");
  const o = await prisma.organization.create({ data: { name, slug } });
  return o.id;
}

export async function materializeDraft(draft: Draft): Promise<MaterializeResult> {
  const payload = draft.payload as Record<string, unknown>;

  switch (draft.type) {
    case DraftType.EVENT: {
      const d = eventDraftSchema.parse(payload);
      const slug = await uniqueSlug(`${d.title}-${d.year}`, "event");
      const event = await prisma.event.create({
        data: {
          title: d.title,
          slug,
          summary: d.summary,
          description: d.description,
          background: d.background,
          category: d.category,
          subcategory: d.subcategory,
          year: d.year,
          date: parseDate(d.date),
          location: d.location,
          stateCode: await stateExists(d.stateCode),
          legalStatus: d.legalStatus,
          investigationStatus: d.investigationStatus,
          evidenceLevel: d.evidenceLevel,
          claimStatus: d.claimStatus,
          reliabilityScore: d.reliabilityScore,
          status: "PUBLISHED",
          sources: { create: d.sources.map((s) => ({ title: s.title, url: s.url || undefined, publication: s.publication, author: s.author, reliabilityScore: s.reliabilityScore ?? 50 })) },
          timeline: { create: d.timeline.map((t, i) => ({ year: t.year, date: parseDate(t.date), title: t.title, description: t.description, sortOrder: i })) },
        },
      });
      for (const p of d.people) {
        const personId = await getOrCreatePerson(p.name);
        await prisma.eventPerson.create({ data: { eventId: event.id, personId, role: p.role } }).catch(() => {});
      }
      for (const o of d.organizations) {
        const orgId = await getOrCreateOrg(o.name);
        await prisma.eventOrganization.create({ data: { eventId: event.id, organizationId: orgId, role: o.role } }).catch(() => {});
      }
      return { entityType: "Event", entityId: event.id, href: `/events/${slug}` };
    }

    case DraftType.PERSON: {
      const d = personDraftSchema.parse(payload);
      const slug = await uniqueSlug(d.name, "person");
      const person = await prisma.person.create({
        data: {
          name: d.name,
          slug,
          party: d.party,
          position: d.position,
          biography: d.biography,
          currentStatus: d.currentStatus,
          birthYear: d.birthYear,
          stateCode: await stateExists(d.stateCode),
          sources: { create: d.sources.map((s) => ({ title: s.title, url: s.url || undefined, reliabilityScore: s.reliabilityScore ?? 50 })) },
        },
      });
      return { entityType: "Person", entityId: person.id, href: `/people/${slug}` };
    }

    case DraftType.ORGANIZATION: {
      const d = organizationDraftSchema.parse(payload);
      const slug = await uniqueSlug(d.name, "organization");
      const org = await prisma.organization.create({
        data: { name: d.name, slug, type: d.type, description: d.description, foundedYear: d.foundedYear },
      });
      return { entityType: "Organization", entityId: org.id, href: `/organizations/${slug}` };
    }

    case DraftType.ARTICLE: {
      const d = articleDraftSchema.parse(payload);
      const slug = await uniqueSlug(d.title, "article");
      const article = await prisma.article.create({
        data: {
          title: d.title,
          slug,
          summary: d.summary,
          content: d.content,
          evidenceLevel: d.evidenceLevel,
          claimStatus: d.claimStatus,
          status: "PUBLISHED",
          publicationDate: new Date(),
          readingMinutes: Math.max(1, Math.round(d.content.split(/\s+/).length / 200)),
          sources: { create: d.sources.map((s) => ({ title: s.title, url: s.url || undefined, reliabilityScore: s.reliabilityScore ?? 50 })) },
          tags: {
            create: d.tags.map((t) => ({
              tag: { connectOrCreate: { where: { slug: slugify(t) }, create: { name: t, slug: slugify(t) } } },
            })),
          },
        },
      });
      return { entityType: "Article", entityId: article.id, href: `/articles/${slug}` };
    }

    case DraftType.TIMELINE: {
      const d = timelineDraftSchema.parse(payload);
      const years = d.entries.map((e) => e.year);
      const slug = await uniqueSlug(d.title, "event");
      const event = await prisma.event.create({
        data: {
          title: d.title,
          slug,
          summary: d.subject ? `Timeline: ${d.subject}` : "Timeline",
          description: d.subject || d.title,
          category: "OTHER",
          year: Math.min(...years),
          evidenceLevel: "LEVEL_3_STRONG_DOCUMENTARY",
          claimStatus: "UNKNOWN",
          status: "PUBLISHED",
          timeline: { create: d.entries.map((e, i) => ({ year: e.year, date: parseDate(e.date), title: e.title, description: e.description, sortOrder: i })) },
        },
      });
      return { entityType: "Event (timeline)", entityId: event.id, href: `/events/${slug}` };
    }

    case DraftType.RELATIONSHIP_MAP: {
      const d = relationshipMapDraftSchema.parse(payload);
      const keyToId = new Map<string, { id: string; type: "PERSON" | "ORGANIZATION" | "EVENT" }>();
      for (const node of d.nodes) {
        if (node.type === "ORGANIZATION") keyToId.set(node.key, { id: await getOrCreateOrg(node.label), type: "ORGANIZATION" });
        else if (node.type === "EVENT") {
          const ev = await prisma.event.findFirst({ where: { title: { equals: node.label, mode: "insensitive" } } });
          if (ev) keyToId.set(node.key, { id: ev.id, type: "EVENT" });
        } else keyToId.set(node.key, { id: await getOrCreatePerson(node.label), type: "PERSON" });
      }
      let created = 0;
      for (const e of d.edges) {
        const s = keyToId.get(e.source);
        const t = keyToId.get(e.target);
        if (!s || !t) continue;
        await prisma.relationship.create({
          data: { sourceType: s.type, sourceId: s.id, targetType: t.type, targetId: t.id, type: e.type, description: e.description },
        }).catch(() => {});
        created++;
      }
      return { entityType: `Relationship map (${created} edges)`, entityId: draft.id, href: `/relationships` };
    }

    default:
      throw new Error(`Unsupported draft type: ${draft.type}`);
  }
}
