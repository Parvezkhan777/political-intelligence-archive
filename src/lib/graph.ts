import type { EntityType } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export type GraphNode = { id: string; label: string; type: EntityType; slug?: string; center?: boolean };
export type GraphEdge = { source: string; target: string; type: string; description?: string | null };
export type Graph = { nodes: GraphNode[]; edges: GraphEdge[] };

async function resolveEntities(refs: { type: EntityType; id: string }[]): Promise<Map<string, GraphNode>> {
  const byType: Record<EntityType, string[]> = { PERSON: [], ORGANIZATION: [], EVENT: [], ARTICLE: [] };
  for (const r of refs) byType[r.type].push(r.id);
  const map = new Map<string, GraphNode>();

  const [people, orgs, events, articles] = await Promise.all([
    byType.PERSON.length ? prisma.person.findMany({ where: { id: { in: byType.PERSON } }, select: { id: true, name: true, slug: true } }) : [],
    byType.ORGANIZATION.length ? prisma.organization.findMany({ where: { id: { in: byType.ORGANIZATION } }, select: { id: true, name: true, slug: true } }) : [],
    byType.EVENT.length ? prisma.event.findMany({ where: { id: { in: byType.EVENT } }, select: { id: true, title: true, slug: true } }) : [],
    byType.ARTICLE.length ? prisma.article.findMany({ where: { id: { in: byType.ARTICLE } }, select: { id: true, title: true, slug: true } }) : [],
  ]);

  people.forEach((p) => map.set(p.id, { id: p.id, label: p.name, type: "PERSON", slug: p.slug }));
  orgs.forEach((o) => map.set(o.id, { id: o.id, label: o.name, type: "ORGANIZATION", slug: o.slug }));
  events.forEach((e) => map.set(e.id, { id: e.id, label: e.title, type: "EVENT", slug: e.slug }));
  articles.forEach((a) => map.set(a.id, { id: a.id, label: a.title, type: "ARTICLE", slug: a.slug }));
  return map;
}

/** One-hop network centered on a single entity. */
export async function getEntityNetwork(centerType: EntityType, centerId: string): Promise<Graph> {
  try {
    const rels = await prisma.relationship.findMany({
      where: {
        OR: [
          { sourceType: centerType, sourceId: centerId },
          { targetType: centerType, targetId: centerId },
        ],
      },
      take: 50,
    });
    const refs = new Set<string>();
    const refList: { type: EntityType; id: string }[] = [];
    const add = (t: EntityType, id: string) => {
      const k = `${t}:${id}`;
      if (!refs.has(k)) { refs.add(k); refList.push({ type: t, id }); }
    };
    add(centerType, centerId);
    rels.forEach((r) => { add(r.sourceType, r.sourceId); add(r.targetType, r.targetId); });

    const nodeMap = await resolveEntities(refList);
    const center = nodeMap.get(centerId);
    if (center) center.center = true;

    const edges: GraphEdge[] = rels
      .filter((r) => nodeMap.has(r.sourceId) && nodeMap.has(r.targetId))
      .map((r) => ({ source: r.sourceId, target: r.targetId, type: r.type, description: r.description }));

    return { nodes: Array.from(nodeMap.values()), edges };
  } catch {
    return { nodes: [], edges: [] };
  }
}

/** Whole-archive graph for the Relationship Explorer (capped). */
export async function getGlobalNetwork(limit = 120): Promise<Graph & { totalEdges: number }> {
  try {
    const [rels, total] = await Promise.all([
      prisma.relationship.findMany({ take: limit, orderBy: { createdAt: "desc" } }),
      prisma.relationship.count(),
    ]);
    const refs = new Set<string>();
    const refList: { type: EntityType; id: string }[] = [];
    const add = (t: EntityType, id: string) => {
      const k = `${t}:${id}`;
      if (!refs.has(k)) { refs.add(k); refList.push({ type: t, id }); }
    };
    rels.forEach((r) => { add(r.sourceType, r.sourceId); add(r.targetType, r.targetId); });
    const nodeMap = await resolveEntities(refList);
    const edges = rels
      .filter((r) => nodeMap.has(r.sourceId) && nodeMap.has(r.targetId))
      .map((r) => ({ source: r.sourceId, target: r.targetId, type: r.type, description: r.description }));
    return { nodes: Array.from(nodeMap.values()), edges, totalEdges: total };
  } catch {
    return { nodes: [], edges: [], totalEdges: 0 };
  }
}
