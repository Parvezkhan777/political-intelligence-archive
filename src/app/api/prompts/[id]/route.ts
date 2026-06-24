import { prisma } from "@/lib/prisma";
import { guard, json } from "@/lib/api";

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const g = await guard("ADMIN");
  if (!g.ok) return g.response;
  const { id } = await params;
  await prisma.prompt.delete({ where: { id } }).catch(() => {});
  return json({ ok: true });
}
