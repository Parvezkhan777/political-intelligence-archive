import type { AuditAction, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

/** Append an entry to the immutable audit log. Never throws into the caller. */
export async function recordAudit(input: {
  action: AuditAction;
  entityType: string;
  entityId?: string | null;
  summary: string;
  userId?: string | null;
  diff?: Prisma.InputJsonValue;
  ipAddress?: string | null;
}): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId ?? null,
        summary: input.summary,
        userId: input.userId ?? null,
        diff: input.diff,
        ipAddress: input.ipAddress ?? null,
      },
    });
  } catch (err) {
    console.error("[audit] failed to record entry", err);
  }
}
