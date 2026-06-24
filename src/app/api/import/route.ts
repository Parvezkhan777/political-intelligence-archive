import { prisma } from "@/lib/prisma";
import { guard, json, error, limit } from "@/lib/api";
import { parseCsv } from "@/lib/csv";
import { recordAudit } from "@/lib/audit";
import { DraftType } from "@prisma/client";

const TYPE_MAP: Record<string, DraftType> = {
  events: DraftType.EVENT,
  people: DraftType.PERSON,
  organizations: DraftType.ORGANIZATION,
  articles: DraftType.ARTICLE,
};

/**
 * POST /api/import — { type, format: "csv"|"json"|"markdown", data: string }
 * Imported records become PENDING drafts (reviewed before publishing).
 */
export async function POST(req: Request) {
  const g = await guard("ADMIN");
  if (!g.ok) return g.response;
  const rl = limit(req, "import", 10, 60_000);
  if (rl) return rl;

  const body = await req.json().catch(() => ({}));
  const type = String(body.type || "");
  const format = String(body.format || "").toLowerCase();
  const data = String(body.data || "");
  const draftType = TYPE_MAP[type];
  if (!draftType) return error(`Unknown type. One of: ${Object.keys(TYPE_MAP).join(", ")}`);
  if (!data.trim()) return error("No data provided.");

  let records: Record<string, unknown>[] = [];
  try {
    if (format === "csv") records = parseCsv(data);
    else if (format === "json") {
      const parsed = JSON.parse(data);
      records = Array.isArray(parsed) ? parsed : [parsed];
    } else if (format === "markdown") {
      // Treat the whole document as a single article draft.
      const firstHeading = data.split("\n").find((l) => l.startsWith("# "))?.replace(/^#\s+/, "");
      records = [{ title: firstHeading || "Imported article", content: data }];
    } else return error("Unknown format. Use csv, json, or markdown.");
  } catch (e) {
    return error(`Parse error: ${(e as Error).message}`);
  }

  if (records.length === 0) return error("No records found in the provided data.");

  const created = await prisma.$transaction(
    records.slice(0, 500).map((rec) =>
      prisma.draft.create({
        data: {
          type: draftType,
          title: String((rec.title as string) || (rec.name as string) || "Imported record").slice(0, 160),
          payload: rec as never,
          createdById: g.session.user.id,
          reviewNotes: `Imported from ${format.toUpperCase()} — review before publishing.`,
        },
      })
    )
  );

  await recordAudit({ action: "IMPORT", entityType: type, summary: `Imported ${created.length} ${type} as drafts (${format})`, userId: g.session.user.id });
  return json({ ok: true, drafted: created.length });
}
