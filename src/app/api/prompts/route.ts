import { prisma } from "@/lib/prisma";
import { guard, json, error } from "@/lib/api";
import { promptSchema } from "@/lib/schemas";

export async function GET(req: Request) {
  const g = await guard("ADMIN");
  if (!g.ok) return g.response;
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const prompts = await prisma.prompt.findMany({
    where: category ? { category: category as never } : {},
    orderBy: { updatedAt: "desc" },
  });
  return json({ prompts });
}

export async function POST(req: Request) {
  const g = await guard("ADMIN");
  if (!g.ok) return g.response;
  const parsed = promptSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return error("Invalid prompt: " + parsed.error.issues.map((i) => i.message).join(", "));
  const prompt = await prisma.prompt.create({ data: { ...parsed.data, createdById: g.session.user.id } });
  return json({ prompt });
}
