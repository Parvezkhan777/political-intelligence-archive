import { prisma } from "@/lib/prisma";
import { guard, json, error, limit } from "@/lib/api";
import { generateDraft } from "@/lib/claude";
import { generateRequestSchema, DRAFT_SCHEMA_BY_TYPE } from "@/lib/schemas";
import { recordAudit } from "@/lib/audit";
import type { Prisma } from "@prisma/client";

// POST /api/ai/generate — natural language -> a structured DRAFT (never published).
export async function POST(req: Request) {
  const g = await guard("ADMIN");
  if (!g.ok) return g.response;
  const rl = limit(req, "ai-generate", 10, 60_000);
  if (rl) return rl;

  const parsed = generateRequestSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return error("Invalid request. Provide { type, instruction }.");
  const { type, instruction, conversationId } = parsed.data;

  let result: { draft: Record<string, unknown>; raw: string; model: string };
  try {
    result = await generateDraft({ type, instruction });
  } catch (e) {
    return error(`AI generation failed: ${(e as Error).message}. Check ANTHROPIC_API_KEY.`, 502);
  }

  // Validate (and normalize) against the target schema so reviewers see clean data.
  const schema = DRAFT_SCHEMA_BY_TYPE[type as keyof typeof DRAFT_SCHEMA_BY_TYPE];
  const validation = schema.safeParse(result.draft);
  const payload = (validation.success ? validation.data : result.draft) as Prisma.InputJsonValue;
  const title =
    (typeof result.draft.title === "string" && result.draft.title) ||
    (typeof result.draft.name === "string" && result.draft.name) ||
    instruction.slice(0, 80);

  const draft = await prisma.draft.create({
    data: {
      type,
      title,
      payload,
      modelUsed: result.model,
      createdById: g.session.user.id,
      conversationId: conversationId || null,
      reviewNotes: validation.success ? null : "AI output did not fully match the schema — review carefully before approving.",
    },
  });

  await recordAudit({
    action: "AI_GENERATE",
    entityType: "Draft",
    entityId: draft.id,
    summary: `Generated ${type} draft: ${title}`,
    userId: g.session.user.id,
  });

  return json({ draft, valid: validation.success });
}
