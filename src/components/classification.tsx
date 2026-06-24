import type {
  EvidenceLevel,
  ClaimStatus,
  LegalStatus,
  InvestigationStatus,
} from "@prisma/client";
import {
  EVIDENCE_LEVELS,
  CLAIM_STATUSES,
  LEGAL_STATUSES,
  INVESTIGATION_STATUSES,
  reliabilityBand,
} from "@/lib/evidence";
import { cn } from "@/lib/utils";
import { ShieldCheck, Scale, Search, Gauge } from "lucide-react";

export function EvidenceBadge({
  level,
  className,
  showIcon = true,
}: {
  level: EvidenceLevel;
  className?: string;
  showIcon?: boolean;
}) {
  const m = EVIDENCE_LEVELS[level];
  return (
    <span
      title={m.description}
      className={cn("inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium", m.className, className)}
    >
      {showIcon && <ShieldCheck className="h-3 w-3" />}
      {m.label}
    </span>
  );
}

export function ClaimStatusBadge({ status, className }: { status: ClaimStatus; className?: string }) {
  const m = CLAIM_STATUSES[status];
  return (
    <span
      title={m.description}
      className={cn("inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-semibold", m.className, className)}
    >
      {m.label}
    </span>
  );
}

export function ReliabilityMeter({ score, className }: { score: number; className?: string }) {
  const band = reliabilityBand(score);
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Gauge className={cn("h-3.5 w-3.5", band.className)} />
      <div className="h-1.5 w-20 overflow-hidden rounded-full bg-muted">
        <div
          className={cn("h-full rounded-full", score >= 70 ? "bg-emerald-500" : score >= 50 ? "bg-amber-500" : "bg-rose-500")}
          style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
        />
      </div>
      <span className={cn("text-xs font-medium", band.className)}>
        {score}/100 · {band.label}
      </span>
    </div>
  );
}

/** Full classification panel used on event/article detail pages. */
export function ClassificationPanel({
  evidenceLevel,
  claimStatus,
  reliabilityScore,
  legalStatus,
  investigationStatus,
}: {
  evidenceLevel: EvidenceLevel;
  claimStatus: ClaimStatus;
  reliabilityScore: number;
  legalStatus?: LegalStatus;
  investigationStatus?: InvestigationStatus;
}) {
  return (
    <div className="rounded-lg border bg-muted/40 p-4">
      <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        <ShieldCheck className="h-3.5 w-3.5" /> Classification
      </div>
      <dl className="grid gap-3 sm:grid-cols-2">
        <div>
          <dt className="text-xs text-muted-foreground">Evidence level</dt>
          <dd className="mt-1">
            <EvidenceBadge level={evidenceLevel} />
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Claim status</dt>
          <dd className="mt-1">
            <ClaimStatusBadge status={claimStatus} />
          </dd>
        </div>
        {legalStatus && (
          <div>
            <dt className="flex items-center gap-1 text-xs text-muted-foreground">
              <Scale className="h-3 w-3" /> Legal status
            </dt>
            <dd className="mt-1 text-sm font-medium">{LEGAL_STATUSES[legalStatus]}</dd>
          </div>
        )}
        {investigationStatus && (
          <div>
            <dt className="flex items-center gap-1 text-xs text-muted-foreground">
              <Search className="h-3 w-3" /> Investigation
            </dt>
            <dd className="mt-1 text-sm font-medium">{INVESTIGATION_STATUSES[investigationStatus]}</dd>
          </div>
        )}
        <div className="sm:col-span-2">
          <dt className="text-xs text-muted-foreground">Reliability</dt>
          <dd className="mt-1">
            <ReliabilityMeter score={reliabilityScore} />
          </dd>
        </div>
      </dl>
    </div>
  );
}
