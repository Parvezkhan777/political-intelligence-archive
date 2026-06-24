import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { DraftReview, type DraftDTO } from "@/components/admin/draft-review";

export const metadata: Metadata = { title: "Drafts" };
export const dynamic = "force-dynamic";

export default async function DraftsPage() {
  const drafts = await prisma.draft
    .findMany({ orderBy: [{ status: "asc" }, { createdAt: "desc" }], take: 100 })
    .catch(() => []);

  const pending = drafts.filter((d) => d.status === "PENDING");
  const processed = drafts.filter((d) => d.status !== "PENDING");

  const toDTO = (d: (typeof drafts)[number]): DraftDTO => ({
    id: d.id, type: d.type, title: d.title, status: d.status, payload: d.payload,
    reviewNotes: d.reviewNotes, modelUsed: d.modelUsed, createdAt: d.createdAt.toISOString(), publishedEntityId: d.publishedEntityId,
  });

  return (
    <div>
      <h1 className="mb-1 font-serif text-2xl font-bold tracking-tight">Drafts</h1>
      <p className="mb-6 text-sm text-muted-foreground">AI-generated and imported records await human approval here. Approving materializes the record into the live database.</p>

      <h2 className="section-rule font-serif text-lg font-bold">Pending ({pending.length})</h2>
      {pending.length === 0 ? (
        <p className="text-sm text-muted-foreground">No pending drafts. Generate one from the AI Command Center.</p>
      ) : (
        <div className="space-y-3">{pending.map((d) => <DraftReview key={d.id} draft={toDTO(d)} />)}</div>
      )}

      {processed.length > 0 && (
        <>
          <h2 className="section-rule mt-10 font-serif text-lg font-bold">Processed ({processed.length})</h2>
          <div className="space-y-3">{processed.map((d) => <DraftReview key={d.id} draft={toDTO(d)} />)}</div>
        </>
      )}
    </div>
  );
}
