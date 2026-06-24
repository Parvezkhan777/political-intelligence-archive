import type { Metadata } from "next";
import { getIndicatorsByCategory } from "@/lib/queries";
import { StatsCategoryView } from "@/components/stats/stats-category-view";

export const metadata: Metadata = { title: "Elections · Statistics" };
export const dynamic = "force-dynamic";

export default async function ElectionsStatsPage() {
  const indicators = await getIndicatorsByCategory("ELECTIONS");
  return (
    <section>
      <h2 className="section-rule font-serif text-2xl font-bold">Elections</h2>
      <StatsCategoryView indicators={indicators} />
    </section>
  );
}
