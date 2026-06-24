import type { Metadata } from "next";
import { getGlobalNetwork } from "@/lib/graph";
import { NetworkGraph } from "@/components/network-graph";
import { SectionHeading } from "@/components/section-heading";
import { Network } from "lucide-react";

export const metadata: Metadata = { title: "Relationship Explorer" };
export const dynamic = "force-dynamic";

export default async function RelationshipsPage() {
  const network = await getGlobalNetwork(150);

  return (
    <div className="container py-8">
      <SectionHeading
        kicker="Section 6"
        title="Relationship Explorer"
        description="People, organizations, and events and the documented links between them. Drag to explore; filter by node type."
      />

      <div className="mb-4 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
        <span className="inline-flex items-center gap-1.5"><Network className="h-4 w-4" /> {network.nodes.length} nodes · {network.edges.length} shown</span>
        {network.totalEdges > network.edges.length && <span>(of {network.totalEdges} total relationships)</span>}
      </div>

      <NetworkGraph graph={network} height={620} />

      <p className="mt-4 text-xs text-muted-foreground">
        Every edge is a documented relationship with its own classification. Person ↔ Person, Person ↔ Organization,
        Person ↔ Event, and Organization ↔ Event links are all represented. Relationships are descriptive, not
        accusatory: an <em>accused-in</em> edge does not imply guilt.
      </p>
    </div>
  );
}
