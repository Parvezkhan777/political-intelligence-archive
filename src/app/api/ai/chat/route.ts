import { prisma } from "@/lib/prisma";
import { guard, json, error, limit } from "@/lib/api";
import { chat, type ChatMessage } from "@/lib/claude";
import { chatRequestSchema } from "@/lib/schemas";
import { recordAudit } from "@/lib/audit";

// POST /api/ai/chat — send a message, get Claude's reply, persist both.
export async function POST(req: Request) {
  const g = await guard("ADMIN");
  if (!g.ok) return g.response;
  const rl = limit(req, "ai-chat", 20, 60_000);
  if (rl) return rl;

  const parsed = chatRequestSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return error("Invalid request body.");
  const { content } = parsed.data;
  let conversationId = parsed.data.conversationId;

  // Ensure a conversation exists and belongs to this admin.
  let conversation = conversationId
    ? await prisma.conversation.findUnique({ where: { id: conversationId } })
    : null;
  if (conversation && conversation.userId !== g.session.user.id) return error("Not found.", 404);
  if (!conversation) {
    conversation = await prisma.conversation.create({
      data: { userId: g.session.user.id, title: content.slice(0, 60) },
    });
    conversationId = conversation.id;
  }

  // Persist the user's message.
  await prisma.message.create({ data: { conversationId: conversation.id, role: "USER", content } });

  // Build history for the model.
  const history = await prisma.message.findMany({
    where: { conversationId: conversation.id },
    orderBy: { createdAt: "asc" },
    take: 40,
  });
  const messages: ChatMessage[] = history.map((m) => ({ role: m.role === "ASSISTANT" ? "assistant" : "user", content: m.content }));

  let reply: string;
  try {
    reply = await chat(messages);
  } catch (e) {
    return error(`AI request failed: ${(e as Error).message}. Check ANTHROPIC_API_KEY.`, 502);
  }

  const assistant = await prisma.message.create({
    data: { conversationId: conversation.id, role: "ASSISTANT", content: reply, model: process.env.ANTHROPIC_MODEL || "claude" },
  });
  await prisma.conversation.update({ where: { id: conversation.id }, data: { updatedAt: new Date() } });
  await recordAudit({ action: "AI_GENERATE", entityType: "Conversation", entityId: conversation.id, summary: "AI chat reply", userId: g.session.user.id });

  return json({ conversationId: conversation.id, message: assistant });
}
