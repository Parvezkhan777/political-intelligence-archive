import { prisma } from "@/lib/prisma";
import { guard, json, error } from "@/lib/api";

export async function GET() {
  const g = await guard("ADMIN");
  if (!g.ok) return g.response;
  const folders = await prisma.conversationFolder.findMany({ where: { userId: g.session.user.id }, orderBy: { name: "asc" } });
  return json({ folders });
}

export async function POST(req: Request) {
  const g = await guard("ADMIN");
  if (!g.ok) return g.response;
  const body = await req.json().catch(() => ({}));
  if (!body.name || typeof body.name !== "string") return error("Folder name required.");
  const folder = await prisma.conversationFolder.create({ data: { name: body.name.slice(0, 80), userId: g.session.user.id } });
  return json({ folder });
}
