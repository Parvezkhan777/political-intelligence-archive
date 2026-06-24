/**
 * The classification system — the editorial spine of the archive.
 * Maps Prisma enums to human labels, descriptions, and badge styling.
 *
 * Rule: an allegation is NEVER rendered as a fact. These mappings keep the
 * distinction visible everywhere an entry is shown.
 */
import type {
  EvidenceLevel,
  ClaimStatus,
  LegalStatus,
  InvestigationStatus,
} from "@prisma/client";

type Meta = {
  label: string;
  short: string;
  description: string;
  /** Tailwind classes for a badge (bg/text/border). */
  className: string;
};

export const EVIDENCE_LEVELS: Record<EvidenceLevel, Meta & { rank: number }> = {
  LEVEL_1_COURT_PROVEN: {
    rank: 1,
    label: "Level 1 · Court-Proven",
    short: "Court-Proven",
    description: "Established through a final judicial finding.",
    className: "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-200 dark:border-emerald-900",
  },
  LEVEL_2_OFFICIAL_INVESTIGATION: {
    rank: 2,
    label: "Level 2 · Official Investigation Confirmed",
    short: "Official Investigation",
    description: "Confirmed by an official statutory investigation or audit.",
    className: "bg-teal-50 text-teal-800 border-teal-200 dark:bg-teal-950 dark:text-teal-200 dark:border-teal-900",
  },
  LEVEL_3_STRONG_DOCUMENTARY: {
    rank: 3,
    label: "Level 3 · Strong Documentary Evidence",
    short: "Documentary",
    description: "Backed by strong primary documents.",
    className: "bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950 dark:text-sky-200 dark:border-sky-900",
  },
  LEVEL_4_INVESTIGATIVE_REPORTING: {
    rank: 4,
    label: "Level 4 · Investigative Reporting",
    short: "Investigative Reporting",
    description: "Reported by credible investigative journalism.",
    className: "bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-950 dark:text-indigo-200 dark:border-indigo-900",
  },
  LEVEL_5_WHISTLEBLOWER: {
    rank: 5,
    label: "Level 5 · Whistleblower Claim",
    short: "Whistleblower",
    description: "Originates from a whistleblower account, not yet corroborated.",
    className: "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950 dark:text-amber-200 dark:border-amber-900",
  },
  LEVEL_6_POLITICAL_ALLEGATION: {
    rank: 6,
    label: "Level 6 · Political Allegation",
    short: "Political Allegation",
    description: "A political allegation; treat with caution.",
    className: "bg-orange-50 text-orange-800 border-orange-200 dark:bg-orange-950 dark:text-orange-200 dark:border-orange-900",
  },
  LEVEL_7_PUBLIC_VIRAL: {
    rank: 7,
    label: "Level 7 · Public / Viral Claim",
    short: "Viral Claim",
    description: "Circulating publicly; unverified.",
    className: "bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950 dark:text-rose-200 dark:border-rose-900",
  },
  LEVEL_8_DEBUNKED: {
    rank: 8,
    label: "Level 8 · Debunked Claim",
    short: "Debunked",
    description: "Investigated and found to be false.",
    className: "bg-zinc-100 text-zinc-700 border-zinc-300 line-through decoration-1 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700",
  },
};

export const CLAIM_STATUSES: Record<ClaimStatus, Meta> = {
  ESTABLISHED_FACT: {
    label: "Established Fact",
    short: "Fact",
    description: "Verified and uncontested.",
    className: "bg-emerald-600 text-white border-emerald-700",
  },
  CONVICTED: {
    label: "Convicted",
    short: "Convicted",
    description: "A conviction has been recorded by a court.",
    className: "bg-red-700 text-white border-red-800",
  },
  UNDER_INVESTIGATION: {
    label: "Under Investigation",
    short: "Investigating",
    description: "Under active official investigation.",
    className: "bg-amber-500 text-white border-amber-600",
  },
  ALLEGATION: {
    label: "Allegation",
    short: "Allegation",
    description: "An allegation that is not established as fact.",
    className: "bg-orange-500 text-white border-orange-600",
  },
  DISPUTED: {
    label: "Disputed",
    short: "Disputed",
    description: "Contested by credible parties.",
    className: "bg-yellow-500 text-black border-yellow-600",
  },
  ACQUITTED: {
    label: "Acquitted",
    short: "Acquitted",
    description: "The accused were cleared by a court.",
    className: "bg-sky-600 text-white border-sky-700",
  },
  DEBUNKED: {
    label: "Debunked",
    short: "Debunked",
    description: "Shown to be false.",
    className: "bg-zinc-500 text-white border-zinc-600",
  },
  UNKNOWN: {
    label: "Unknown",
    short: "Unknown",
    description: "Status not yet determined.",
    className: "bg-zinc-300 text-zinc-800 border-zinc-400",
  },
};

export const LEGAL_STATUSES: Record<LegalStatus, string> = {
  NOT_APPLICABLE: "Not applicable",
  COMPLAINT_FILED: "Complaint filed",
  FIR_REGISTERED: "FIR registered",
  CHARGESHEETED: "Chargesheeted",
  UNDER_TRIAL: "Under trial",
  CONVICTED: "Convicted",
  ACQUITTED: "Acquitted",
  APPEAL_PENDING: "Appeal pending",
  SETTLED: "Settled",
  CLOSED: "Closed",
  DISCHARGED: "Discharged",
};

export const INVESTIGATION_STATUSES: Record<InvestigationStatus, string> = {
  NOT_INITIATED: "Not initiated",
  ONGOING: "Ongoing",
  COMPLETED: "Completed",
  CLOSED: "Closed",
  REOPENED: "Reopened",
  STALLED: "Stalled",
};

/** Reliability score (0–100) -> qualitative band + color. */
export function reliabilityBand(score: number) {
  if (score >= 85) return { label: "Very high", className: "text-emerald-600" };
  if (score >= 70) return { label: "High", className: "text-teal-600" };
  if (score >= 50) return { label: "Moderate", className: "text-amber-600" };
  if (score >= 30) return { label: "Low", className: "text-orange-600" };
  return { label: "Very low", className: "text-rose-600" };
}

export const EVIDENCE_LEVEL_OPTIONS = Object.entries(EVIDENCE_LEVELS).map(([value, m]) => ({
  value: value as EvidenceLevel,
  label: m.label,
}));

export const CLAIM_STATUS_OPTIONS = Object.entries(CLAIM_STATUSES).map(([value, m]) => ({
  value: value as ClaimStatus,
  label: m.label,
}));
