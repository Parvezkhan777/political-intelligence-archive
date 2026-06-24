import { json, limit } from "@/lib/api";
import { globalSearch } from "@/lib/search";

// GET /api/search?q=... — public global search (rate limited).
export async function GET(req: Request) {
  const rl = limit(req, "search", 60, 60_000);
  if (rl) return rl;
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") ?? "";
  const results = await globalSearch(q, 10);
  return json({ q, count: results.length, results });
}
