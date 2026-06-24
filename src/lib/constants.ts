export const SITE = {
  name: process.env.NEXT_PUBLIC_APP_NAME || "Political Intelligence Archive",
  shortName: "PIA",
  tagline: "Source-driven. Evidence-ranked. Never assumes an allegation is a fact.",
  description:
    "A searchable intelligence and public-information platform: political events, controversies, governance performance, statistics, and relationship mapping — every claim classified.",
};

export const MAIN_NAV: { title: string; href: string }[] = [
  { title: "Dashboard", href: "/" },
  { title: "Events", href: "/events" },
  { title: "People", href: "/people" },
  { title: "Organizations", href: "/organizations" },
  { title: "Articles", href: "/articles" },
  { title: "Statistics", href: "/stats" },
  { title: "Timeline", href: "/timeline" },
  { title: "Relationships", href: "/relationships" },
];

export const STATS_NAV: { title: string; href: string }[] = [
  { title: "Economy", href: "/stats/economy" },
  { title: "Crime", href: "/stats/crime" },
  { title: "Governance", href: "/stats/governance" },
  { title: "Elections", href: "/stats/elections" },
  { title: "Infrastructure", href: "/stats/infrastructure" },
  { title: "States", href: "/stats/states" },
];

export const ADMIN_NAV: { title: string; href: string }[] = [
  { title: "Overview", href: "/admin" },
  { title: "AI Command Center", href: "/admin/ai" },
  { title: "Drafts", href: "/admin/drafts" },
  { title: "Articles", href: "/admin/articles" },
  { title: "Prompt Library", href: "/admin/prompts" },
  { title: "Import / Export", href: "/admin/import-export" },
  { title: "Audit Log", href: "/admin/audit" },
];

/** Indicator keys to surface on the homepage national dashboard, in order. */
export const DASHBOARD_INDICATORS = [
  "gdp_growth",
  "inflation_cpi",
  "unemployment",
  "govt_debt_gdp",
  "fiscal_deficit",
  "forex_reserves",
  "tax_revenue",
  "corruption_cases",
  "pending_court_cases",
  "parliament_productivity",
  "crime_rate",
  "infra_spending",
  "population",
  "literacy",
  "hdi",
  "energy_production",
  "internet_penetration",
  "railway_accidents",
  "road_accidents",
  "bridge_failures",
  "disaster_events",
];
