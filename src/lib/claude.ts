/**
 * Claude API integration for the AI Command Center (ADMIN only).
 *
 * Two entry points:
 *  - chat():      free-form conversation (ChatGPT-style interface).
 *  - generateDraft(): turn a natural-language command into a *structured
 *                     draft* (never auto-published) matching a target shape.
 */
import Anthropic from "@anthropic-ai/sdk";

const MODEL = process.env.ANTHROPIC_MODEL || "claude-opus-4-8";

export function getAnthropic(): Anthropic {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error("ANTHROPIC_API_KEY is not configured. Set it in your environment to use AI features.");
  }
  return new Anthropic({ apiKey });
}

export const ARCHIVE_SYSTEM_PROMPT = `You are the research assistant for the Political Intelligence Archive, a neutral, source-driven political research platform.

Core editorial rules — never violate:
1. NEVER present an allegation as an established fact. Always classify.
2. Every substantive claim must carry an evidence level (1-8) and a claim status.
3. Separate "what is established", "what is alleged", and "what is unknown".
4. Be neutral and non-partisan. Avoid loaded language. Attribute claims to sources.
5. Prefer primary sources (court orders, official audits, gazettes) over commentary.
6. When unsure, say so. Do not fabricate sources, dates, case numbers, or quotes.

Evidence levels: 1 Court-Proven, 2 Official Investigation Confirmed, 3 Strong Documentary,
4 Investigative Reporting, 5 Whistleblower, 6 Political Allegation, 7 Public/Viral, 8 Debunked.
Claim statuses: ESTABLISHED_FACT, UNDER_INVESTIGATION, ALLEGATION, DISPUTED, ACQUITTED, CONVICTED, DEBUNKED, UNKNOWN.`;

export type ChatMessage = { role: "user" | "assistant"; content: string };

export async function chat(messages: ChatMessage[], system = ARCHIVE_SYSTEM_PROMPT): Promise<string> {
  const client = getAnthropic();
  const res = await client.messages.create({
    model: MODEL,
    max_tokens: 4096,
    system,
    messages: messages.map((m) => ({ role: m.role, content: m.content })),
  });
  return res.content
    .filter((b) => b.type === "text")
    .map((b) => (b as { text: string }).text)
    .join("\n");
}

/**
 * Ask Claude to produce a structured draft as strict JSON for a given draft type.
 * Returns the parsed object plus the raw text for auditing.
 */
export async function generateDraft(args: {
  type: "ARTICLE" | "EVENT" | "PERSON" | "ORGANIZATION" | "TIMELINE" | "RELATIONSHIP_MAP";
  instruction: string;
}): Promise<{ draft: Record<string, unknown>; raw: string; model: string }> {
  const client = getAnthropic();
  const schema = DRAFT_SCHEMAS[args.type];

  const res = await client.messages.create({
    model: MODEL,
    max_tokens: 4096,
    system: `${ARCHIVE_SYSTEM_PROMPT}

You will output ONLY a single JSON object (no markdown fences, no prose) that matches this TypeScript shape for a ${args.type} draft:

${schema}

Fill fields you can support from well-known public record. Use null or empty arrays where unknown. Choose conservative evidenceLevel/claimStatus values. Do not invent precise figures, case numbers, or quotes you are unsure of.`,
    messages: [{ role: "user", content: args.instruction }],
  });

  const raw = res.content
    .filter((b) => b.type === "text")
    .map((b) => (b as { text: string }).text)
    .join("\n")
    .trim();

  return { draft: safeParseJson(raw), raw, model: MODEL };
}

function safeParseJson(text: string): Record<string, unknown> {
  let t = text.trim();
  // Strip accidental ```json fences.
  if (t.startsWith("```")) t = t.replace(/^```(?:json)?/i, "").replace(/```$/i, "").trim();
  const start = t.indexOf("{");
  const end = t.lastIndexOf("}");
  if (start !== -1 && end !== -1) t = t.slice(start, end + 1);
  try {
    return JSON.parse(t);
  } catch {
    return { _unparsed: text };
  }
}

const DRAFT_SCHEMAS: Record<string, string> = {
  ARTICLE: `{
  "title": string, "summary": string, "content": string (markdown),
  "evidenceLevel": EvidenceLevel, "claimStatus": ClaimStatus,
  "tags": string[], "sources": { "title": string, "url"?: string, "publication"?: string, "reliabilityScore"?: number }[]
}`,
  EVENT: `{
  "title": string, "summary": string, "description": string, "background"?: string,
  "category": EventCategory, "subcategory"?: string, "year": number, "date"?: string (ISO), "location"?: string, "stateCode"?: string,
  "legalStatus": LegalStatus, "investigationStatus": InvestigationStatus,
  "evidenceLevel": EvidenceLevel, "claimStatus": ClaimStatus, "reliabilityScore": number (0-100),
  "people": { "name": string, "role"?: string }[], "organizations": { "name": string, "role"?: string }[],
  "timeline": { "year": number, "date"?: string, "title": string, "description"?: string }[],
  "sources": { "title": string, "url"?: string, "publication"?: string, "reliabilityScore"?: number }[]
}`,
  PERSON: `{
  "name": string, "party"?: string, "position"?: string, "biography": string,
  "currentStatus"?: string, "stateCode"?: string, "birthYear"?: number,
  "sources": { "title": string, "url"?: string }[]
}`,
  ORGANIZATION: `{
  "name": string, "type": OrganizationType, "description": string, "foundedYear"?: number,
  "sources": { "title": string, "url"?: string }[]
}`,
  TIMELINE: `{
  "title": string, "subject": string,
  "entries": { "year": number, "date"?: string (ISO), "title": string, "description"?: string }[]
}`,
  RELATIONSHIP_MAP: `{
  "title": string,
  "nodes": { "key": string, "type": "PERSON"|"ORGANIZATION"|"EVENT", "label": string }[],
  "edges": { "source": string (node key), "target": string (node key), "type": RelationshipType, "description"?: string }[]
}`,
};
