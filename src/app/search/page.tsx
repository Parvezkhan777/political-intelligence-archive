import type { Metadata } from "next";
import Link from "next/link";
import { globalSearch, type SearchHit } from "@/lib/search";
import { GlobalSearch } from "@/components/layout/global-search";
import { SectionHeading } from "@/components/section-heading";
import { Clock, User, Building2, Newspaper } from "lucide-react";

export const metadata: Metadata = { title: "Search" };
export const dynamic = "force-dynamic";

const ICON = { EVENT: Clock, PERSON: User, ORGANIZATION: Building2, ARTICLE: Newspaper };
const LABEL = { EVENT: "Events", PERSON: "People", ORGANIZATION: "Organizations", ARTICLE: "Articles" };

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const hits = q ? await globalSearch(q, 12) : [];
  const grouped = hits.reduce<Record<string, SearchHit[]>>((acc, h) => {
    (acc[h.type] ??= []).push(h);
    return acc;
  }, {});

  return (
    <div className="container max-w-4xl py-8">
      <SectionHeading kicker="Section 6" title="Search" description="Search across events, people, organizations, and articles." />

      <div className="mb-8">
        <GlobalSearch />
      </div>

      {!q ? (
        <p className="text-sm text-muted-foreground">Enter a query above to search the archive.</p>
      ) : hits.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center">
          <p className="text-sm text-muted-foreground">No results for “{q}”.</p>
        </div>
      ) : (
        <div className="space-y-8">
          <p className="text-sm text-muted-foreground">{hits.length} result{hits.length === 1 ? "" : "s"} for “{q}”</p>
          {(["EVENT", "PERSON", "ORGANIZATION", "ARTICLE"] as const).map((type) => {
            const items = grouped[type];
            if (!items?.length) return null;
            const Icon = ICON[type];
            return (
              <section key={type}>
                <h2 className="mb-3 flex items-center gap-2 font-serif text-lg font-bold">
                  <Icon className="h-4 w-4" /> {LABEL[type]} <span className="text-sm font-normal text-muted-foreground">({items.length})</span>
                </h2>
                <ul className="space-y-2">
                  {items.map((h) => (
                    <li key={h.id}>
                      <Link href={h.href} className="group block rounded-lg border bg-card p-4 transition-all hover:border-accent/40 hover:shadow-md">
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-medium group-hover:text-accent">{h.title}</span>
                          {h.meta && <span className="shrink-0 text-xs text-muted-foreground">{h.meta}</span>}
                        </div>
                        {h.snippet && <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{h.snippet}</p>}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
