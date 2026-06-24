import type { Metadata } from "next";
import { getIndicatorsByCategory } from "@/lib/queries";
import { StatsCategoryView } from "@/components/stats/stats-category-view";

export const metadata: Metadata = { title: "Economy · Statistics" };
export const dynamic = "force-dynamic";

export default async function EconomyStatsPage() {
  const indicators = await getIndicatorsByCategory("ECONOMY");
  return (
    <section>
      <h2 className="section-rule font-serif text-2xl font-bold">Economy</h2>
      <StatsCategoryView indicators={indicators} />
    </section>
  );
}
