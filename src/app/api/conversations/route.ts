import { prisma } from "@/lib/prisma";
import { guard, json, error } from "@/lib/api";

// GET /api/conversations — list current admin's conversations (+ optional ?q= search)
export async function GET(req: Request) {
  const g = await guard("ADMIN");
  if (!g.ok) return g.response;
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim();

  const conversations = await prisma.conversation.findMany({
    where: {
      userId: g.session.user.id,
      archived: false,
      ...(q
        ? { OR: [{ title: { contains: q, mode: "insensitive" } }, { messages: { some: { content: { contains: q, mode: "insensitive" } } } }] }
        : {}),
    },
    orderBy: { updatedAt: "desc" },
    include: { folder: true, _count: { select: { messages: true } } },
    take: 100,
  });
  const folders = await prisma.conversationFolder.findMany({ where: { userId: g.session.user.id }, orderBy: { name: "asc" } });
  return json({ conversations, folders });
}

// POST /api/conversations — create a new conversation
export async function POST(req: Request) {
  const g = await guard("ADMIN");
  if (!g.ok) return g.response;
  const body = await req.json().catch(() => ({}));
  const conversation = await prisma.conversation.create({
    data: {
      userId: g.session.user.id,
      title: typeof body.title === "string" && body.title ? body.title.slice(0, 120) : "New conversation",
      folderId: typeof body.folderId === "string" ? body.folderId : null,
    },
  });
  return json({ conversation });
}
