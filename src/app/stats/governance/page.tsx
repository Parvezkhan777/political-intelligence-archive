import type { Metadata } from "next";
import { getIndicatorsByCategory } from "@/lib/queries";
import { StatsCategoryView } from "@/components/stats/stats-category-view";

export const metadata: Metadata = { title: "Governance · Statistics" };
export const dynamic = "force-dynamic";

export default async function GovernanceStatsPage() {
  const indicators = await getIndicatorsByCategory("GOVERNANCE");
  return (
    <section>
      <h2 className="section-rule font-serif text-2xl font-bold">Governance</h2>
      <StatsCategoryView indicators={indicators} />
    </section>
  );
}
