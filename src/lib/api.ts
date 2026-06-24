import { NextResponse } from "next/server";
import type { Role } from "@prisma/client";
import { auth, hasRole } from "@/lib/auth";
import { rateLimit, clientKey } from "@/lib/rate-limit";

export function json(data: unknown, init?: ResponseInit) {
  return NextResponse.json(data, init);
}

export function error(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

type Guard =
  | { ok: true; session: NonNullable<Awaited<ReturnType<typeof auth>>> }
  | { ok: false; response: NextResponse };

/** Require an authenticated user with at least `role`. */
export async function guard(role: Role): Promise<Guard> {
  const session = await auth();
  if (!session?.user) return { ok: false, response: error("Authentication required.", 401) };
  if (!hasRole(session.user.role, role)) return { ok: false, response: error("Insufficient permissions.", 403) };
  return { ok: true, session };
}

/** Apply a rate limit; returns a 429 response if exceeded, else null. */
export function limit(req: Request, scope: string, max: number, windowMs = 60_000): NextResponse | null {
  const r = rateLimit(clientKey(req, scope), max, windowMs);
  if (!r.success) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Please slow down." },
      { status: 429, headers: { "Retry-After": String(Math.ceil((r.resetAt - Date.now()) / 1000)) } }
    );
  }
  return null;
}
