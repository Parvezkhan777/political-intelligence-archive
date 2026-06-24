import { prisma } from "@/lib/prisma";
import { guard, json, error } from "@/lib/api";

async function owned(id: string, userId: string) {
  const c = await prisma.conversation.findUnique({ where: { id } });
  return c && c.userId === userId ? c : null;
}

// GET /api/conversations/[id] — messages of a conversation
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const g = await guard("ADMIN");
  if (!g.ok) return g.response;
  const { id } = await params;
  if (!(await owned(id, g.session.user.id))) return error("Not found.", 404);
  const conversation = await prisma.conversation.findUnique({
    where: { id },
    include: { messages: { orderBy: { createdAt: "asc" } }, drafts: { orderBy: { createdAt: "desc" } } },
  });
  return json({ conversation });
}

// PATCH /api/conversations/[id] — rename / move to folder / archive
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const g = await guard("ADMIN");
  if (!g.ok) return g.response;
  const { id } = await params;
  if (!(await owned(id, g.session.user.id))) return error("Not found.", 404);
  const body = await req.json().catch(() => ({}));
  const conversation = await prisma.conversation.update({
    where: { id },
    data: {
      ...(typeof body.title === "string" ? { title: body.title.slice(0, 120) } : {}),
      ...(body.folderId !== undefined ? { folderId: body.folderId || null } : {}),
      ...(typeof body.archived === "boolean" ? { archived: body.archived } : {}),
    },
  });
  return json({ conversation });
}

// DELETE /api/conversations/[id]
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const g = await guard("ADMIN");
  if (!g.ok) return g.response;
  const { id } = await params;
  if (!(await owned(id, g.session.user.id))) return error("Not found.", 404);
  await prisma.conversation.delete({ where: { id } });
  return json({ ok: true });
}
