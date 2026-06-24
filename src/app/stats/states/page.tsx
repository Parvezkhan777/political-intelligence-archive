import type { Metadata } from "next";
import { getStatesData } from "@/lib/queries";
import { StatesExplorer } from "@/components/stats/states-explorer";

export const metadata: Metadata = { title: "States · Statistics" };
export const dynamic = "force-dynamic";

export default async function StatesStatsPage({ searchParams }: { searchParams: Promise<{ state?: string }> }) {
  const { state } = await searchParams;
  const states = await getStatesData();
  return (
    <section>
      <h2 className="section-rule font-serif text-2xl font-bold">State Comparison</h2>
      <StatesExplorer states={states} initialState={state} />
    </section>
  );
}
