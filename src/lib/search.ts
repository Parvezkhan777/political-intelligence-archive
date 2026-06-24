import { prisma } from "@/lib/prisma";

export type SearchHit = {
  id: string;
  type: "EVENT" | "PERSON" | "ORGANIZATION" | "ARTICLE";
  title: string;
  href: string;
  snippet?: string | null;
  meta?: string | null;
};

/**
 * Global search across Events, People, Organizations, and Articles.
 *
 * Uses case-insensitive `contains` for portability. PostgreSQL full-text
 * search is also enabled in the Prisma schema (fullTextSearchPostgres preview);
 * to switch a field to ranked FTS, replace `{ contains }` with `{ search }`
 * using websearch syntax, e.g. `{ title: { search: q.split(" ").join(" & ") } }`.
 */
export async function globalSearch(q: string, limitPer = 8): Promise<SearchHit[]> {
  const term = q.trim();
  if (!term) return [];

  try {
    const [events, people, orgs, articles] = await Promise.all([
      prisma.event.findMany({
        where: {
          status: "PUBLISHED",
          OR: [
            { title: { contains: term, mode: "insensitive" } },
            { summary: { contains: term, mode: "insensitive" } },
            { description: { contains: term, mode: "insensitive" } },
          ],
        },
        take: limitPer,
        orderBy: { year: "desc" },
      }),
      prisma.person.findMany({
        where: {
          OR: [
            { name: { contains: term, mode: "insensitive" } },
            { position: { contains: term, mode: "insensitive" } },
            { biography: { contains: term, mode: "insensitive" } },
          ],
        },
        take: limitPer,
      }),
      prisma.organization.findMany({
        where: {
          OR: [
            { name: { contains: term, mode: "insensitive" } },
            { description: { contains: term, mode: "insensitive" } },
          ],
        },
        take: limitPer,
      }),
      prisma.article.findMany({
        where: {
          status: "PUBLISHED",
          OR: [
            { title: { contains: term, mode: "insensitive" } },
            { summary: { contains: term, mode: "insensitive" } },
            { content: { contains: term, mode: "insensitive" } },
          ],
        },
        take: limitPer,
      }),
    ]);

    return [
      ...events.map((e): SearchHit => ({ id: e.id, type: "EVENT", title: e.title, href: `/events/${e.slug}`, snippet: e.summary, meta: `${e.category.replace(/_/g, " ")} · ${e.year}` })),
      ...people.map((p): SearchHit => ({ id: p.id, type: "PERSON", title: p.name, href: `/people/${p.slug}`, snippet: p.position, meta: p.party })),
      ...orgs.map((o): SearchHit => ({ id: o.id, type: "ORGANIZATION", title: o.name, href: `/organizations/${o.slug}`, snippet: o.description, meta: o.type.replace(/_/g, " ") })),
      ...articles.map((a): SearchHit => ({ id: a.id, type: "ARTICLE", title: a.title, href: `/articles/${a.slug}`, snippet: a.summary, meta: "Article" })),
    ];
  } catch {
    return [];
  }
}
