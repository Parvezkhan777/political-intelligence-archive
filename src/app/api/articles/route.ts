import { z } from "zod";
import { EvidenceLevel, ClaimStatus, ContentStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { guard, json, error } from "@/lib/api";
import { slugify } from "@/lib/utils";
import { recordAudit } from "@/lib/audit";

const articleInput = z.object({
  title: z.string().min(2),
  slug: z.string().optional(),
  summary: z.string().optional(),
  content: z.string().min(1),
  status: z.nativeEnum(ContentStatus).default(ContentStatus.DRAFT),
  featured: z.boolean().optional().default(false),
  evidenceLevel: z.nativeEnum(EvidenceLevel).default(EvidenceLevel.LEVEL_4_INVESTIGATIVE_REPORTING),
  claimStatus: z.nativeEnum(ClaimStatus).default(ClaimStatus.UNKNOWN),
  categoryId: z.string().optional().nullable(),
});

async function uniqueArticleSlug(base: string): Promise<string> {
  const root = slugify(base) || "article";
  const existing = await prisma.article.findUnique({ where: { slug: root } });
  return existing ? `${root}-${Date.now().toString(36).slice(-4)}` : root;
}

export async function POST(req: Request) {
  const g = await guard("EDITOR");
  if (!g.ok) return g.response;
  const parsed = articleInput.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return error("Invalid: " + parsed.error.issues.map((i) => i.message).join(", "));
  const d = parsed.data;
  const slug = await uniqueArticleSlug(d.slug || d.title);
  const article = await prisma.article.create({
    data: {
      title: d.title,
      slug,
      summary: d.summary,
      content: d.content,
      status: d.status,
      featured: d.featured,
      evidenceLevel: d.evidenceLevel,
      claimStatus: d.claimStatus,
      categoryId: d.categoryId || null,
      authorId: g.session.user.id,
      publicationDate: d.status === "PUBLISHED" ? new Date() : null,
      readingMinutes: Math.max(1, Math.round(d.content.split(/\s+/).length / 200)),
    },
  });
  await recordAudit({ action: "CREATE", entityType: "Article", entityId: article.id, summary: `Created article: ${article.title}`, userId: g.session.user.id });
  return json({ article });
}
