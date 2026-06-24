import { z } from "zod";
import {
  EvidenceLevel,
  ClaimStatus,
  LegalStatus,
  InvestigationStatus,
  EventCategory,
  OrganizationType,
  EntityType,
  RelationshipType,
  DraftType,
} from "@prisma/client";

const evidence = z.nativeEnum(EvidenceLevel).catch(EvidenceLevel.LEVEL_6_POLITICAL_ALLEGATION);
const claim = z.nativeEnum(ClaimStatus).catch(ClaimStatus.UNKNOWN);
const legal = z.nativeEnum(LegalStatus).catch(LegalStatus.NOT_APPLICABLE);
const investigation = z.nativeEnum(InvestigationStatus).catch(InvestigationStatus.NOT_INITIATED);
const eventCategory = z.nativeEnum(EventCategory).catch(EventCategory.OTHER);
const orgType = z.nativeEnum(OrganizationType).catch(OrganizationType.OTHER);

export const sourceSchema = z.object({
  title: z.string().optional(),
  url: z.string().url().optional().or(z.literal("")).optional(),
  publication: z.string().optional(),
  author: z.string().optional(),
  reliabilityScore: z.coerce.number().min(0).max(100).optional().default(50),
});

export const eventDraftSchema = z.object({
  title: z.string().min(2),
  summary: z.string().optional().default(""),
  description: z.string().min(1),
  background: z.string().optional(),
  category: eventCategory,
  subcategory: z.string().optional(),
  year: z.coerce.number().int().min(1900).max(2100),
  date: z.string().optional(),
  location: z.string().optional(),
  stateCode: z.string().max(3).optional(),
  legalStatus: legal.optional().default(LegalStatus.NOT_APPLICABLE),
  investigationStatus: investigation.optional().default(InvestigationStatus.NOT_INITIATED),
  evidenceLevel: evidence,
  claimStatus: claim,
  reliabilityScore: z.coerce.number().min(0).max(100).optional().default(50),
  people: z.array(z.object({ name: z.string(), role: z.string().optional() })).optional().default([]),
  organizations: z.array(z.object({ name: z.string(), role: z.string().optional() })).optional().default([]),
  timeline: z.array(z.object({ year: z.coerce.number(), date: z.string().optional(), title: z.string(), description: z.string().optional() })).optional().default([]),
  sources: z.array(sourceSchema).optional().default([]),
});

export const personDraftSchema = z.object({
  name: z.string().min(2),
  party: z.string().optional(),
  position: z.string().optional(),
  biography: z.string().optional().default(""),
  currentStatus: z.string().optional(),
  stateCode: z.string().max(3).optional(),
  birthYear: z.coerce.number().int().optional(),
  sources: z.array(sourceSchema).optional().default([]),
});

export const organizationDraftSchema = z.object({
  name: z.string().min(2),
  type: orgType,
  description: z.string().optional().default(""),
  foundedYear: z.coerce.number().int().optional(),
  sources: z.array(sourceSchema).optional().default([]),
});

export const articleDraftSchema = z.object({
  title: z.string().min(2),
  summary: z.string().optional().default(""),
  content: z.string().min(1),
  evidenceLevel: evidence,
  claimStatus: claim,
  tags: z.array(z.string()).optional().default([]),
  sources: z.array(sourceSchema).optional().default([]),
});

export const timelineDraftSchema = z.object({
  title: z.string().min(2),
  subject: z.string().optional().default(""),
  entries: z.array(z.object({ year: z.coerce.number(), date: z.string().optional(), title: z.string(), description: z.string().optional() })).min(1),
});

export const relationshipMapDraftSchema = z.object({
  title: z.string().min(2),
  nodes: z.array(z.object({ key: z.string(), type: z.nativeEnum(EntityType).catch(EntityType.PERSON), label: z.string() })).min(1),
  edges: z.array(z.object({ source: z.string(), target: z.string(), type: z.nativeEnum(RelationshipType).catch(RelationshipType.ASSOCIATED_WITH), description: z.string().optional() })).default([]),
});

export const DRAFT_SCHEMA_BY_TYPE = {
  [DraftType.EVENT]: eventDraftSchema,
  [DraftType.PERSON]: personDraftSchema,
  [DraftType.ORGANIZATION]: organizationDraftSchema,
  [DraftType.ARTICLE]: articleDraftSchema,
  [DraftType.TIMELINE]: timelineDraftSchema,
  [DraftType.RELATIONSHIP_MAP]: relationshipMapDraftSchema,
} as const;

export const generateRequestSchema = z.object({
  type: z.nativeEnum(DraftType),
  instruction: z.string().min(3).max(4000),
  conversationId: z.string().optional(),
});

export const chatRequestSchema = z.object({
  conversationId: z.string().optional(),
  content: z.string().min(1).max(8000),
});

export const promptSchema = z.object({
  title: z.string().min(2).max(200),
  category: z.enum(["RESEARCH", "TIMELINE", "PROFILE_CREATION", "RELATIONSHIP_ANALYSIS", "STATISTICS_ANALYSIS", "ARTICLE_GENERATION"]),
  body: z.string().min(3),
  description: z.string().optional(),
});
