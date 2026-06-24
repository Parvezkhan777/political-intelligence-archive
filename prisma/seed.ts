/**
 * Seed script — Political Intelligence Archive
 *
 * Loads:
 *  - Users (admin/editor/viewer)
 *  - Indian states
 *  - National + state statistics indicators with multi-year series
 *    (REPRESENTATIVE SAMPLE FIGURES — replace with sourced official data)
 *  - A small set of accurately-classified public-record events, people,
 *    organizations, sources, relationships, an article, and prompts.
 *
 * Editorial rule encoded throughout: claims are classified, never assumed.
 * Matters that ended in acquittal are marked ACQUITTED, etc.
 *
 * Run: npm run db:seed
 */
import { PrismaClient, Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const YEARS = [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024];

/** Deterministic interpolated series with a gentle wiggle. */
function series(start: number, end: number, decimals = 1) {
  const n = YEARS.length;
  return YEARS.map((year, i) => {
    const t = i / (n - 1);
    const base = start + (end - start) * t;
    const wiggle = Math.sin(i * 1.7) * (Math.abs(end - start) || start) * 0.04;
    const value = Number((base + wiggle).toFixed(decimals));
    return { year, value };
  });
}

const STATES: Array<{ code: string; name: string; capital: string; region: string; population: number }> = [
  { code: "MH", name: "Maharashtra", capital: "Mumbai", region: "West", population: 123144000 },
  { code: "UP", name: "Uttar Pradesh", capital: "Lucknow", region: "North", population: 199812000 },
  { code: "BR", name: "Bihar", capital: "Patna", region: "East", population: 104099000 },
  { code: "WB", name: "West Bengal", capital: "Kolkata", region: "East", population: 91276000 },
  { code: "TN", name: "Tamil Nadu", capital: "Chennai", region: "South", population: 72147000 },
  { code: "KA", name: "Karnataka", capital: "Bengaluru", region: "South", population: 61095000 },
  { code: "GJ", name: "Gujarat", capital: "Gandhinagar", region: "West", population: 60439000 },
  { code: "RJ", name: "Rajasthan", capital: "Jaipur", region: "North", population: 68548000 },
  { code: "MP", name: "Madhya Pradesh", capital: "Bhopal", region: "Central", population: 72627000 },
  { code: "AP", name: "Andhra Pradesh", capital: "Amaravati", region: "South", population: 49577000 },
  { code: "TS", name: "Telangana", capital: "Hyderabad", region: "South", population: 35004000 },
  { code: "KL", name: "Kerala", capital: "Thiruvananthapuram", region: "South", population: 33406000 },
  { code: "PB", name: "Punjab", capital: "Chandigarh", region: "North", population: 27743000 },
  { code: "HR", name: "Haryana", capital: "Chandigarh", region: "North", population: 25351000 },
  { code: "DL", name: "Delhi", capital: "New Delhi", region: "North", population: 16788000 },
  { code: "OD", name: "Odisha", capital: "Bhubaneswar", region: "East", population: 41974000 },
  { code: "AS", name: "Assam", capital: "Dispur", region: "Northeast", population: 31206000 },
  { code: "JH", name: "Jharkhand", capital: "Ranchi", region: "East", population: 32988000 },
];

type IndicatorSeed = {
  key: string;
  name: string;
  category: Prisma.IndicatorCreateInput["category"];
  unit: string;
  higherIsBetter: boolean;
  source: string;
  start: number;
  end: number;
  decimals?: number;
};

const INDICATORS: IndicatorSeed[] = [
  { key: "gdp_growth", name: "GDP Growth", category: "ECONOMY", unit: "%", higherIsBetter: true, source: "Representative sample", start: 8.0, end: 7.0 },
  { key: "inflation_cpi", name: "Inflation (CPI)", category: "ECONOMY", unit: "%", higherIsBetter: false, source: "Representative sample", start: 5.9, end: 4.9 },
  { key: "unemployment", name: "Unemployment", category: "ECONOMY", unit: "%", higherIsBetter: false, source: "Representative sample", start: 5.4, end: 4.2 },
  { key: "govt_debt_gdp", name: "Government Debt", category: "ECONOMY", unit: "% of GDP", higherIsBetter: false, source: "Representative sample", start: 68, end: 82 },
  { key: "fiscal_deficit", name: "Fiscal Deficit", category: "ECONOMY", unit: "% of GDP", higherIsBetter: false, source: "Representative sample", start: 3.9, end: 5.6 },
  { key: "forex_reserves", name: "Foreign Reserves", category: "ECONOMY", unit: "$ bn", higherIsBetter: true, source: "Representative sample", start: 350, end: 645 },
  { key: "tax_revenue", name: "Tax Revenue", category: "ECONOMY", unit: "₹ lakh cr", higherIsBetter: true, source: "Representative sample", start: 14.6, end: 34.4 },
  { key: "corruption_cases", name: "Corruption Cases", category: "GOVERNANCE", unit: "cases registered", higherIsBetter: false, source: "Representative sample", start: 4200, end: 4600, decimals: 0 },
  { key: "pending_court_cases", name: "Pending Court Cases", category: "GOVERNANCE", unit: "crore", higherIsBetter: false, source: "Representative sample", start: 2.8, end: 5.1, decimals: 2 },
  { key: "parliament_productivity", name: "Parliament Productivity", category: "GOVERNANCE", unit: "% of scheduled time", higherIsBetter: true, source: "Representative sample", start: 95, end: 55, decimals: 0 },
  { key: "crime_rate", name: "Crime Rate", category: "CRIME", unit: "per 100k", higherIsBetter: false, source: "Representative sample", start: 234, end: 258, decimals: 0 },
  { key: "infra_spending", name: "Infrastructure Spending", category: "INFRASTRUCTURE", unit: "₹ lakh cr", higherIsBetter: true, source: "Representative sample", start: 3.3, end: 11.1 },
  { key: "population", name: "Population", category: "DEMOGRAPHICS", unit: "crore", higherIsBetter: true, source: "Representative sample", start: 129, end: 144, decimals: 0 },
  { key: "literacy", name: "Literacy", category: "DEMOGRAPHICS", unit: "%", higherIsBetter: true, source: "Representative sample", start: 72, end: 78, decimals: 1 },
  { key: "hdi", name: "Human Development Index", category: "SOCIAL", unit: "index", higherIsBetter: true, source: "Representative sample", start: 0.627, end: 0.685, decimals: 3 },
  { key: "energy_production", name: "Energy Production", category: "ENERGY", unit: "TWh", higherIsBetter: true, source: "Representative sample", start: 1168, end: 1620, decimals: 0 },
  { key: "internet_penetration", name: "Internet Penetration", category: "INFRASTRUCTURE", unit: "%", higherIsBetter: true, source: "Representative sample", start: 27, end: 55, decimals: 0 },
  { key: "railway_accidents", name: "Railway Accidents", category: "INFRASTRUCTURE", unit: "incidents", higherIsBetter: false, source: "Representative sample", start: 107, end: 40, decimals: 0 },
  { key: "road_accidents", name: "Road Accidents", category: "INFRASTRUCTURE", unit: "lakh", higherIsBetter: false, source: "Representative sample", start: 5.0, end: 4.6, decimals: 2 },
  { key: "bridge_failures", name: "Bridge Failures", category: "INFRASTRUCTURE", unit: "incidents", higherIsBetter: false, source: "Representative sample", start: 6, end: 9, decimals: 0 },
  { key: "disaster_events", name: "Disaster Events", category: "GOVERNANCE", unit: "declared events", higherIsBetter: false, source: "Representative sample", start: 14, end: 23, decimals: 0 },
  { key: "voter_turnout", name: "Voter Turnout (General Elections)", category: "ELECTIONS", unit: "%", higherIsBetter: true, source: "Representative sample", start: 66, end: 67.4, decimals: 1 },
  { key: "women_representation", name: "Women in Lok Sabha", category: "ELECTIONS", unit: "%", higherIsBetter: true, source: "Representative sample", start: 11, end: 15, decimals: 1 },
  { key: "electoral_candidates", name: "Candidates Contesting", category: "ELECTIONS", unit: "thousand", higherIsBetter: true, source: "Representative sample", start: 8.2, end: 8.4, decimals: 1 },
  { key: "voters_registered", name: "Registered Voters", category: "ELECTIONS", unit: "crore", higherIsBetter: true, source: "Representative sample", start: 83, end: 97, decimals: 0 },
];

// State-level latest-year indicators for the state dashboard.
const STATE_INDICATORS: IndicatorSeed[] = [
  { key: "state_crime_rate", name: "Crime Rate", category: "CRIME", unit: "per 100k", higherIsBetter: false, source: "Representative sample", start: 0, end: 0 },
  { key: "state_literacy", name: "Literacy", category: "DEMOGRAPHICS", unit: "%", higherIsBetter: true, source: "Representative sample", start: 0, end: 0 },
  { key: "state_per_capita", name: "Per Capita Income", category: "ECONOMY", unit: "₹ '000", higherIsBetter: true, source: "Representative sample", start: 0, end: 0 },
  { key: "state_pending_cases", name: "Pending Court Cases", category: "GOVERNANCE", unit: "lakh", higherIsBetter: false, source: "Representative sample", start: 0, end: 0 },
];

async function main() {
  console.log("⏳ Seeding Political Intelligence Archive…");

  // ---- Users ---------------------------------------------------------------
  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? "admin@archive.local";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "ChangeMe!2026";
  const adminHash = await bcrypt.hash(adminPassword, 12);
  const editorHash = await bcrypt.hash("Editor!2026", 12);
  const viewerHash = await bcrypt.hash("Viewer!2026", 12);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { role: "ADMIN", passwordHash: adminHash },
    create: { email: adminEmail, name: "Archive Admin", role: "ADMIN", passwordHash: adminHash },
  });
  await prisma.user.upsert({
    where: { email: "editor@archive.local" },
    update: { role: "EDITOR", passwordHash: editorHash },
    create: { email: "editor@archive.local", name: "Desk Editor", role: "EDITOR", passwordHash: editorHash },
  });
  await prisma.user.upsert({
    where: { email: "viewer@archive.local" },
    update: { role: "VIEWER", passwordHash: viewerHash },
    create: { email: "viewer@archive.local", name: "Public Viewer", role: "VIEWER", passwordHash: viewerHash },
  });
  console.log(`  ✓ Users (admin: ${adminEmail})`);

  // ---- States --------------------------------------------------------------
  for (const s of STATES) {
    await prisma.state.upsert({
      where: { code: s.code },
      update: { name: s.name, capital: s.capital, region: s.region, population: BigInt(s.population) },
      create: { code: s.code, name: s.name, capital: s.capital, region: s.region, population: BigInt(s.population) },
    });
  }
  console.log(`  ✓ ${STATES.length} states`);

  // ---- National indicators + series ---------------------------------------
  for (const ind of INDICATORS) {
    await prisma.indicator.upsert({
      where: { key: ind.key },
      update: { name: ind.name, category: ind.category, unit: ind.unit, higherIsBetter: ind.higherIsBetter, source: ind.source, scope: "NATIONAL" },
      create: { key: ind.key, name: ind.name, category: ind.category, unit: ind.unit, higherIsBetter: ind.higherIsBetter, source: ind.source, scope: "NATIONAL" },
    });
    // National values have stateCode = NULL. Because NULLs are distinct in a
    // unique index, upsert can't match them — so reset and insert fresh.
    await prisma.indicatorValue.deleteMany({ where: { indicatorKey: ind.key, stateCode: null } });
    await prisma.indicatorValue.createMany({
      data: series(ind.start, ind.end, ind.decimals ?? 1).map((point) => ({
        indicatorKey: ind.key,
        year: point.year,
        value: point.value,
      })),
    });
  }
  console.log(`  ✓ ${INDICATORS.length} national indicators × ${YEARS.length} years`);

  // ---- State indicators (latest year) -------------------------------------
  for (const ind of STATE_INDICATORS) {
    await prisma.indicator.upsert({
      where: { key: ind.key },
      update: { name: ind.name, category: ind.category, unit: ind.unit, higherIsBetter: ind.higherIsBetter, source: ind.source, scope: "STATE" },
      create: { key: ind.key, name: ind.name, category: ind.category, unit: ind.unit, higherIsBetter: ind.higherIsBetter, source: ind.source, scope: "STATE" },
    });
  }
  let stateValueCount = 0;
  for (const s of STATES) {
    // Deterministic pseudo-values derived from the state code so the demo is stable.
    const seedNum = s.code.charCodeAt(0) + s.code.charCodeAt(1);
    const vals: Record<string, number> = {
      state_crime_rate: 180 + (seedNum % 140),
      state_literacy: 66 + (seedNum % 30),
      state_per_capita: 90 + (seedNum % 220),
      state_pending_cases: 5 + (seedNum % 40),
    };
    for (const ind of STATE_INDICATORS) {
      await prisma.indicatorValue.upsert({
        where: { indicatorKey_stateCode_year: { indicatorKey: ind.key, stateCode: s.code, year: 2024 } },
        update: { value: vals[ind.key] },
        create: { indicatorKey: ind.key, stateCode: s.code, year: 2024, value: vals[ind.key] },
      });
      stateValueCount++;
    }
  }
  console.log(`  ✓ ${stateValueCount} state indicator values`);

  // ---- Organizations -------------------------------------------------------
  const orgs = await Promise.all(
    [
      { name: "Central Bureau of Investigation", slug: "cbi", type: "INVESTIGATIVE_AGENCY" as const, description: "India's premier investigating agency, operating under the Department of Personnel and Training.", foundedYear: 1963 },
      { name: "Enforcement Directorate", slug: "enforcement-directorate", type: "INVESTIGATIVE_AGENCY" as const, description: "Financial investigation agency enforcing economic laws including the PMLA and FEMA.", foundedYear: 1956 },
      { name: "Comptroller and Auditor General of India", slug: "cag", type: "REGULATOR" as const, description: "Supreme audit institution of India, established by the Constitution.", foundedYear: 1858 },
      { name: "Supreme Court of India", slug: "supreme-court-of-india", type: "COURT" as const, description: "The highest judicial forum and final court of appeal under the Constitution of India.", foundedYear: 1950 },
      { name: "Election Commission of India", slug: "election-commission-of-india", type: "COMMISSION" as const, description: "Constitutional body administering election processes in India.", foundedYear: 1950 },
    ].map((o) =>
      prisma.organization.upsert({ where: { slug: o.slug }, update: o, create: o })
    )
  );
  const orgBySlug = Object.fromEntries(orgs.map((o) => [o.slug, o]));
  console.log(`  ✓ ${orgs.length} organizations`);

  // ---- People (neutral, biographical) -------------------------------------
  const people = await Promise.all(
    [
      { name: "A. Raja", slug: "a-raja", party: "DMK", position: "Former Union Minister of Communications & IT", biography: "Indian politician and Member of Parliament. Served as Union Telecom Minister (2007–2010).", currentStatus: "Member of Parliament" },
      { name: "Manmohan Singh", slug: "manmohan-singh", party: "INC", position: "Former Prime Minister of India (2004–2014)", biography: "Economist and statesman who served as the 13th Prime Minister of India and earlier as Finance Minister and RBI Governor.", currentStatus: "Former Prime Minister" },
      { name: "Nitin Gadkari", slug: "nitin-gadkari", party: "BJP", position: "Union Minister of Road Transport & Highways", biography: "Indian politician serving as Union Minister for Road Transport and Highways; former president of his party.", currentStatus: "Union Minister", stateCode: "MH" },
    ].map((p) => prisma.person.upsert({ where: { slug: p.slug }, update: p, create: p }))
  );
  const personBySlug = Object.fromEntries(people.map((p) => [p.slug, p]));
  console.log(`  ✓ ${people.length} people`);

  // ---- Events (accurately classified) -------------------------------------
  const event2g = await prisma.event.upsert({
    where: { slug: "2g-spectrum-case" },
    update: {},
    create: {
      title: "2G Spectrum Allocation Case",
      slug: "2g-spectrum-case",
      summary:
        "Allegations of irregularities in the 2008 allocation of 2G spectrum licences. A CBI special court acquitted all accused in December 2017; appeals are pending.",
      description:
        "The 2G spectrum case concerned the 2008 allocation of telecom licences and spectrum. A 2010 report by the Comptroller and Auditor General estimated a notional revenue loss, which became the basis of public controversy. The CBI filed charges; in December 2017 a special CBI court acquitted all accused, holding that the prosecution had failed to prove the charges. The matter is under appeal before the Delhi High Court.",
      background:
        "Spectrum licences were issued on a first-come-first-served basis at 2001 price levels. The CAG's 2010 performance audit estimated a notional loss, a figure that was widely debated. The Supreme Court in 2012 cancelled 122 licences.",
      currentStatusNote: "All accused acquitted by the trial court (2017). Appeals pending before the Delhi High Court.",
      category: "CORRUPTION",
      subcategory: "Telecom licensing",
      year: 2008,
      date: new Date("2008-01-10"),
      location: "New Delhi",
      stateCode: "DL",
      legalStatus: "ACQUITTED",
      investigationStatus: "COMPLETED",
      evidenceLevel: "LEVEL_2_OFFICIAL_INVESTIGATION",
      claimStatus: "ACQUITTED",
      reliabilityScore: 70,
      featured: true,
    },
  });
  await prisma.eventPerson.upsert({
    where: { eventId_personId: { eventId: event2g.id, personId: personBySlug["a-raja"].id } },
    update: { role: "Accused (acquitted, 2017)" },
    create: { eventId: event2g.id, personId: personBySlug["a-raja"].id, role: "Accused (acquitted, 2017)" },
  });
  for (const slug of ["cbi", "cag", "supreme-court-of-india"]) {
    await prisma.eventOrganization.upsert({
      where: { eventId_organizationId: { eventId: event2g.id, organizationId: orgBySlug[slug].id } },
      update: {},
      create: { eventId: event2g.id, organizationId: orgBySlug[slug].id, role: slug === "cag" ? "Audited" : slug === "cbi" ? "Investigated" : "Adjudicated" },
    });
  }
  await prisma.eventTimelineEntry.createMany({
    data: [
      { eventId: event2g.id, year: 2008, date: new Date("2008-01-10"), title: "Licences allocated", description: "2G spectrum licences issued at 2001 price levels.", sortOrder: 1 },
      { eventId: event2g.id, year: 2010, date: new Date("2010-11-16"), title: "CAG report tabled", description: "CAG performance audit estimates a notional revenue loss.", sortOrder: 2 },
      { eventId: event2g.id, year: 2012, date: new Date("2012-02-02"), title: "Supreme Court cancels licences", description: "122 licences cancelled by the Supreme Court.", sortOrder: 3 },
      { eventId: event2g.id, year: 2017, date: new Date("2017-12-21"), title: "Trial court acquits all accused", description: "Special CBI court holds charges not proven.", sortOrder: 4 },
    ],
    skipDuplicates: true,
  });
  await prisma.source.createMany({
    data: [
      { eventId: event2g.id, title: "Supreme Court judgment cancelling 2G licences (2012)", publication: "Supreme Court of India", reliabilityScore: 98, url: "https://main.sci.gov.in/" },
      { eventId: event2g.id, title: "CBI special court acquittal order (2017)", publication: "CBI Special Court, New Delhi", reliabilityScore: 95 },
      { eventId: event2g.id, title: "CAG Report No. 19 of 2010-11 (Performance Audit)", publication: "Comptroller and Auditor General of India", reliabilityScore: 90, url: "https://cag.gov.in/" },
    ],
    skipDuplicates: true,
  });

  const eventHighways = await prisma.event.upsert({
    where: { slug: "national-highways-expansion-program" },
    update: {},
    create: {
      title: "National Highways Expansion Programme",
      slug: "national-highways-expansion-program",
      summary:
        "Sustained increase in the pace of national highway construction over the last decade, tracked as a governance-performance indicator.",
      description:
        "India's national highway network expanded materially over the past decade, with annual construction pace rising. This entry tracks governance performance and infrastructure outcomes rather than any allegation.",
      category: "INFRASTRUCTURE",
      subcategory: "Roads",
      year: 2021,
      date: new Date("2021-04-01"),
      location: "Pan-India",
      legalStatus: "NOT_APPLICABLE",
      investigationStatus: "NOT_INITIATED",
      evidenceLevel: "LEVEL_3_STRONG_DOCUMENTARY",
      claimStatus: "ESTABLISHED_FACT",
      reliabilityScore: 85,
      featured: true,
    },
  });
  await prisma.eventPerson.upsert({
    where: { eventId_personId: { eventId: eventHighways.id, personId: personBySlug["nitin-gadkari"].id } },
    update: { role: "Portfolio Minister" },
    create: { eventId: eventHighways.id, personId: personBySlug["nitin-gadkari"].id, role: "Portfolio Minister" },
  });
  console.log("  ✓ events (2 sample, accurately classified)");

  // ---- Relationships -------------------------------------------------------
  await prisma.relationship.createMany({
    data: [
      { sourceType: "PERSON", sourceId: personBySlug["a-raja"].id, targetType: "EVENT", targetId: event2g.id, type: "ACQUITTED_IN", description: "Acquitted by the trial court in 2017." },
      { sourceType: "ORGANIZATION", sourceId: orgBySlug["cbi"].id, targetType: "EVENT", targetId: event2g.id, type: "INVESTIGATED_BY", description: "CBI investigated and prosecuted the case." },
      { sourceType: "PERSON", sourceId: personBySlug["nitin-gadkari"].id, targetType: "EVENT", targetId: eventHighways.id, type: "ASSOCIATED_WITH", description: "Portfolio minister during the programme." },
    ],
    skipDuplicates: true,
  });
  console.log("  ✓ relationships");

  // ---- Category / Article --------------------------------------------------
  const category = await prisma.category.upsert({
    where: { slug: "investigations" },
    update: {},
    create: { name: "Investigations", slug: "investigations" },
  });
  await prisma.article.upsert({
    where: { slug: "reading-the-evidence-ladder" },
    update: {},
    create: {
      title: "Reading the Evidence Ladder: How This Archive Classifies Claims",
      slug: "reading-the-evidence-ladder",
      summary:
        "A short guide to the eight-level evidence scale and the claim-status taxonomy that governs every entry in the archive.",
      content:
        "# Reading the Evidence Ladder\n\nEvery entry in this archive carries two labels: an **evidence level** (1–8) and a **claim status**. The archive never collapses an allegation into a fact.\n\n## Why this matters\n\nA political allegation (Level 6) and a court-proven finding (Level 1) are not the same kind of statement, and the platform refuses to display them as if they were. A reader should be able to see, at a glance, how strongly a claim is supported and where it currently stands legally.\n\n## The two axes\n\n- **Evidence level** answers: *how well-supported is this?*\n- **Claim status** answers: *where does this stand right now?*\n\nAn item can be a strong allegation (good sourcing) that is still legally an allegation, or a weak rumour that has been formally debunked.",
      status: "PUBLISHED",
      featured: true,
      evidenceLevel: "LEVEL_3_STRONG_DOCUMENTARY",
      claimStatus: "ESTABLISHED_FACT",
      publicationDate: new Date("2026-01-15"),
      readingMinutes: 4,
      authorId: admin.id,
      categoryId: category.id,
    },
  });
  console.log("  ✓ article + category");

  // ---- Prompt library ------------------------------------------------------
  await prisma.prompt.createMany({
    data: [
      { title: "Neutral event brief", category: "RESEARCH", body: "Summarize the following matter in a neutral, source-driven tone. Classify the evidence level (1-8) and claim status. Never assert an allegation as fact. List the strongest sources.", description: "Baseline research framing.", createdById: admin.id },
      { title: "Build a chronological timeline", category: "TIMELINE", body: "Produce a chronological timeline of dated, individually sourced milestones for {topic}. Each entry: date, one-line description, source.", description: "Timeline generation.", createdById: admin.id },
      { title: "Politician profile (neutral)", category: "PROFILE_CREATION", body: "Draft a neutral biographical profile for {person}: party, positions held, notable verifiable facts. Separate established facts from allegations and label each.", description: "Profile drafting.", createdById: admin.id },
      { title: "Relationship map", category: "RELATIONSHIP_ANALYSIS", body: "Identify documented relationships among the listed people and organizations for {topic}. Output edges as source -> type -> target with a one-line, sourced description.", description: "Graph extraction.", createdById: admin.id },
      { title: "Explain a statistical trend", category: "STATISTICS_ANALYSIS", body: "Given this indicator series, describe the trend, note caveats about data quality, and avoid causal claims that the data cannot support.", description: "Stats analysis.", createdById: admin.id },
      { title: "Investigative article draft", category: "ARTICLE_GENERATION", body: "Draft an investigative article on {topic} with: headline, summary, background, what is established, what is alleged, what remains unknown, and a sources list. Mark every claim's status.", description: "Long-form drafting.", createdById: admin.id },
    ],
    skipDuplicates: true,
  });
  console.log("  ✓ prompt library");

  console.log("✅ Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
