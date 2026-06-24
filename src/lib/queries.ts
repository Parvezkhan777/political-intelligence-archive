/**
 * Server-side read helpers. Every function degrades gracefully: if the database
 * is unreachable (e.g. before first setup) it returns an empty result instead of
 * crashing the page, and logs a warning.
 */
import { prisma } from "@/lib/prisma";
import { DASHBOARD_INDICATORS } from "@/lib/constants";

async function safe<T>(fn: () => Promise<T>, fallback: T, label: string): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    console.warn(`[queries] ${label} failed — returning fallback. Is the database running & migrated?`, (err as Error)?.message);
    return fallback;
  }
}

export type IndicatorWithPoints = {
  key: string;
  name: string;
  unit: string | null;
  category: string;
  higherIsBetter: boolean;
  points: { year: number; value: number }[];
};

export async function getDashboardIndicators(): Promise<IndicatorWithPoints[]> {
  return safe(
    async () => {
      const indicators = await prisma.indicator.findMany({
        where: { key: { in: DASHBOARD_INDICATORS }, scope: "NATIONAL" },
        include: { values: { where: { stateCode: null }, orderBy: { year: "asc" } } },
      });
      const byKey = new Map(indicators.map((i) => [i.key, i]));
      return DASHBOARD_INDICATORS.map((key) => byKey.get(key))
        .filter(Boolean)
        .map((i) => ({
          key: i!.key,
          name: i!.name,
          unit: i!.unit,
          category: i!.category,
          higherIsBetter: i!.higherIsBetter,
          points: i!.values.map((v) => ({ year: v.year, value: v.value })),
        }));
    },
    [],
    "getDashboardIndicators"
  );
}

export async function getIndicatorsByCategory(category: string): Promise<IndicatorWithPoints[]> {
  return safe(
    async () => {
      const indicators = await prisma.indicator.findMany({
        where: { category: category as never, scope: "NATIONAL" },
        include: { values: { where: { stateCode: null }, orderBy: { year: "asc" } } },
        orderBy: { name: "asc" },
      });
      return indicators.map((i) => ({
        key: i.key,
        name: i.name,
        unit: i.unit,
        category: i.category,
        higherIsBetter: i.higherIsBetter,
        points: i.values.map((v) => ({ year: v.year, value: v.value })),
      }));
    },
    [],
    "getIndicatorsByCategory"
  );
}

export async function getBreakingEvents(take = 6) {
  return safe(
    () =>
      prisma.event.findMany({
        where: { status: "PUBLISHED" },
        orderBy: [{ updatedAt: "desc" }],
        take,
        include: {
          state: true,
          people: { include: { person: true }, take: 3 },
          organizations: { include: { organization: true }, take: 3 },
        },
      }),
    [],
    "getBreakingEvents"
  );
}

export async function getFeaturedEvents(take = 3) {
  return safe(
    () =>
      prisma.event.findMany({
        where: { featured: true, status: "PUBLISHED" },
        orderBy: { updatedAt: "desc" },
        take,
        include: { state: true },
      }),
    [],
    "getFeaturedEvents"
  );
}

export async function getFeaturedArticles(take = 3) {
  return safe(
    () =>
      prisma.article.findMany({
        where: { featured: true, status: "PUBLISHED" },
        orderBy: { publicationDate: "desc" },
        take,
        include: { author: true, category: true },
      }),
    [],
    "getFeaturedArticles"
  );
}

export type StateDatum = {
  code: string;
  name: string;
  capital: string | null;
  region: string | null;
  population: number | null;
  metrics: Record<string, number>;
  eventCount: number;
};

export async function getStatesData(): Promise<StateDatum[]> {
  return safe(
    async () => {
      const states = await prisma.state.findMany({
        include: {
          values: { where: { year: 2024 }, include: { indicator: true } },
          _count: { select: { events: true } },
        },
        orderBy: { name: "asc" },
      });
      return states.map((s) => ({
        code: s.code,
        name: s.name,
        capital: s.capital,
        region: s.region,
        population: s.population ? Number(s.population) : null,
        metrics: Object.fromEntries(s.values.map((v) => [v.indicatorKey, v.value])),
        eventCount: s._count.events,
      }));
    },
    [],
    "getStatesData"
  );
}

export async function getEntityCounts() {
  return safe(
    async () => {
      const [events, people, orgs, sources] = await Promise.all([
        prisma.event.count(),
        prisma.person.count(),
        prisma.organization.count(),
        prisma.source.count(),
      ]);
      return { events, people, orgs, sources };
    },
    { events: 0, people: 0, orgs: 0, sources: 0 },
    "getEntityCounts"
  );
}

export async function getTimelineEvents(take = 200) {
  return safe(
    () =>
      prisma.event.findMany({
        where: { status: "PUBLISHED" },
        orderBy: [{ year: "asc" }, { date: "asc" }],
        take,
        select: {
          id: true,
          title: true,
          slug: true,
          year: true,
          date: true,
          category: true,
          stateCode: true,
          evidenceLevel: true,
          claimStatus: true,
          summary: true,
        },
      }),
    [],
    "getTimelineEvents"
  );
}
