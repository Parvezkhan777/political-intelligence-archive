import { z } from "zod";
import { EvidenceLevel, ClaimStatus, ContentStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { guard, json, error } from "@/lib/api";
import { recordAudit } from "@/lib/audit";

const patchInput = z.object({
  title: z.string().min(2).optional(),
  summary: z.string().optional(),
  content: z.string().optional(),
  status: z.nativeEnum(ContentStatus).optional(),
  featured: z.boolean().optional(),
  evidenceLevel: z.nativeEnum(EvidenceLevel).optional(),
  claimStatus: z.nativeEnum(ClaimStatus).optional(),
  categoryId: z.string().nullable().optional(),
});

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const g = await guard("EDITOR");
  if (!g.ok) return g.response;
  const { id } = await params;
  const existing = await prisma.article.findUnique({ where: { id } });
  if (!existing) return error("Article not found.", 404);
  const parsed = patchInput.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return error("Invalid update.");
  const d = parsed.data;
  const becomingPublished = d.status === "PUBLISHED" && existing.status !== "PUBLISHED";

  const article = await prisma.article.update({
    where: { id },
    data: {
      ...d,
      categoryId: d.categoryId === undefined ? undefined : d.categoryId || null,
      ...(d.content ? { readingMinutes: Math.max(1, Math.round(d.content.split(/\s+/).length / 200)) } : {}),
      ...(becomingPublished ? { publicationDate: existing.publicationDate ?? new Date() } : {}),
    },
  });
  await recordAudit({
    action: becomingPublished ? "PUBLISH" : d.status === "ARCHIVED" ? "ARCHIVE" : "UPDATE",
    entityType: "Article",
    entityId: id,
    summary: `${becomingPublished ? "Published" : "Updated"} article: ${article.title}`,
    userId: g.session.user.id,
  });
  return json({ article });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const g = await guard("ADMIN");
  if (!g.ok) return g.response;
  const { id } = await params;
  await prisma.article.delete({ where: { id } }).catch(() => {});
  await recordAudit({ action: "DELETE", entityType: "Article", entityId: id, summary: "Deleted article", userId: g.session.user.id });
  return json({ ok: true });
}
