import { prisma } from "@/lib/prisma";
import { guard, error } from "@/lib/api";
import { toCsv } from "@/lib/csv";
import { recordAudit } from "@/lib/audit";

const TYPES = ["events", "people", "organizations", "articles", "sources", "relationships"] as const;
type ExportType = (typeof TYPES)[number];

async function fetchRows(type: ExportType): Promise<Record<string, unknown>[]> {
  switch (type) {
    case "events":
      return prisma.event.findMany({ select: { id: true, title: true, slug: true, category: true, year: true, location: true, legalStatus: true, investigationStatus: true, evidenceLevel: true, claimStatus: true, reliabilityScore: true, summary: true } });
    case "people":
      return prisma.person.findMany({ select: { id: true, name: true, slug: true, party: true, position: true, currentStatus: true } });
    case "organizations":
      return prisma.organization.findMany({ select: { id: true, name: true, slug: true, type: true, foundedYear: true, description: true } });
    case "articles":
      return prisma.article.findMany({ select: { id: true, title: true, slug: true, status: true, evidenceLevel: true, claimStatus: true, publicationDate: true, summary: true } });
    case "sources":
      return prisma.source.findMany({ select: { id: true, title: true, url: true, publication: true, author: true, reliabilityScore: true } });
    case "relationships":
      return prisma.relationship.findMany({ select: { id: true, sourceType: true, sourceId: true, targetType: true, targetId: true, type: true, description: true } });
  }
}

// GET /api/export?type=events&format=csv|json
export async function GET(req: Request) {
  const g = await guard("EDITOR");
  if (!g.ok) return g.response;
  const { searchParams } = new URL(req.url);
  const type = (searchParams.get("type") || "events") as ExportType;
  const format = (searchParams.get("format") || "json").toLowerCase();
  if (!TYPES.includes(type)) return error(`Unknown type. One of: ${TYPES.join(", ")}`);

  const rows = await fetchRows(type);
  await recordAudit({ action: "EXPORT", entityType: type, summary: `Exported ${rows.length} ${type} as ${format}`, userId: g.session.user.id });

  if (format === "csv") {
    return new Response(toCsv(rows), {
      headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${type}.csv"` },
    });
  }
  return new Response(JSON.stringify(rows, null, 2), {
    headers: { "Content-Type": "application/json", "Content-Disposition": `attachment; filename="${type}.json"` },
  });
}
