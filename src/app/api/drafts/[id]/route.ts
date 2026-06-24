import { prisma } from "@/lib/prisma";
import { guard, json, error } from "@/lib/api";
import { materializeDraft } from "@/lib/materialize";
import { recordAudit } from "@/lib/audit";

// POST /api/drafts/[id] — { action: "approve" | "reject", notes? }
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const g = await guard("ADMIN");
  if (!g.ok) return g.response;
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const action = body.action as string;

  const draft = await prisma.draft.findUnique({ where: { id } });
  if (!draft) return error("Draft not found.", 404);
  if (draft.status !== "PENDING") return error(`Draft already ${draft.status.toLowerCase()}.`, 409);

  if (action === "reject") {
    await prisma.draft.update({
      where: { id },
      data: { status: "REJECTED", reviewedById: g.session.user.id, reviewNotes: body.notes ?? null },
    });
    await recordAudit({ action: "REJECT", entityType: "Draft", entityId: id, summary: `Rejected draft: ${draft.title}`, userId: g.session.user.id });
    return json({ ok: true, status: "REJECTED" });
  }

  if (action === "approve") {
    try {
      const result = await materializeDraft(draft);
      await prisma.draft.update({
        where: { id },
        data: { status: "PUBLISHED", reviewedById: g.session.user.id, approvedAt: new Date(), publishedEntityId: result.entityId },
      });
      await recordAudit({
        action: "PUBLISH",
        entityType: result.entityType,
        entityId: result.entityId,
        summary: `Approved & published ${result.entityType} from draft: ${draft.title}`,
        userId: g.session.user.id,
      });
      return json({ ok: true, status: "PUBLISHED", result });
    } catch (e) {
      return error(`Could not materialize draft: ${(e as Error).message}`, 422);
    }
  }

  return error("Unknown action. Use 'approve' or 'reject'.");
}

// PATCH /api/drafts/[id] — edit the payload before approval
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const g = await guard("ADMIN");
  if (!g.ok) return g.response;
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const draft = await prisma.draft.findUnique({ where: { id } });
  if (!draft) return error("Draft not found.", 404);
  const updated = await prisma.draft.update({
    where: { id },
    data: { payload: body.payload ?? draft.payload ?? undefined, title: typeof body.title === "string" ? body.title : draft.title },
  });
  return json({ draft: updated });
}
