import type { Metadata } from "next";
import { getIndicatorsByCategory } from "@/lib/queries";
import { StatsCategoryView } from "@/components/stats/stats-category-view";

export const metadata: Metadata = { title: "Crime · Statistics" };
export const dynamic = "force-dynamic";

export default async function CrimeStatsPage() {
  const indicators = await getIndicatorsByCategory("CRIME");
  return (
    <section>
      <h2 className="section-rule font-serif text-2xl font-bold">Crime</h2>
      <StatsCategoryView indicators={indicators} />
    </section>
  );
}
