import {
  getDashboardIndicators,
  getBreakingEvents,
  getFeaturedEvents,
  getFeaturedArticles,
  getStatesData,
  getTimelineEvents,
  getEntityCounts,
} from "@/lib/queries";
import { Hero } from "@/components/home/hero";
import { NationalDashboard } from "@/components/home/national-dashboard";
import { BreakingDevelopments } from "@/components/home/breaking-developments";
import { FeaturedInvestigations } from "@/components/home/featured-investigations";
import { StateDashboard } from "@/components/home/state-dashboard";
import { TimelinePreview } from "@/components/home/timeline-preview";
import { SectionHeading } from "@/components/section-heading";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [indicators, breaking, featuredEvents, featuredArticles, states, timeline, counts] = await Promise.all([
    getDashboardIndicators(),
    getBreakingEvents(6),
    getFeaturedEvents(3),
    getFeaturedArticles(3),
    getStatesData(),
    getTimelineEvents(40),
    getEntityCounts(),
  ]);

  return (
    <>
      <Hero stats={counts} />

      <div className="container space-y-14 py-10">
        <NationalDashboard indicators={indicators} />

        <BreakingDevelopments events={breaking} />

        <FeaturedInvestigations events={featuredEvents} articles={featuredArticles} />

        <section>
          <SectionHeading
            kicker="Section 4"
            title="State Dashboard"
            description="Click a state to view its metrics, finances, and tracked events."
            href="/stats/states"
          />
          <StateDashboard states={states} />
        </section>

        <section>
          <SectionHeading
            kicker="Section 5"
            title="Timeline"
            description="From 1947 to the present — every milestone classified."
            href="/timeline"
          />
          <TimelinePreview events={timeline} />
        </section>
      </div>
    </>
  );
}
