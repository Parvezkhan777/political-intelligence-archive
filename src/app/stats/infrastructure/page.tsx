import type { Metadata } from "next";
import { getIndicatorsByCategory } from "@/lib/queries";
import { StatsCategoryView } from "@/components/stats/stats-category-view";

export const metadata: Metadata = { title: "Infrastructure · Statistics" };
export const dynamic = "force-dynamic";

export default async function InfrastructureStatsPage() {
  const indicators = await getIndicatorsByCategory("INFRASTRUCTURE");
  return (
    <section>
      <h2 className="section-rule font-serif text-2xl font-bold">Infrastructure</h2>
      <StatsCategoryView indicators={indicators} />
    </section>
  );
}
