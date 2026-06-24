import Link from "next/link";
import { ShieldHalf } from "lucide-react";
import { MAIN_NAV, STATS_NAV, SITE } from "@/lib/constants";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t bg-muted/30">
      <div className="container grid gap-8 py-10 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2 font-serif text-lg font-bold">
            <ShieldHalf className="h-5 w-5 text-accent" /> {SITE.name}
          </div>
          <p className="mt-3 max-w-md text-sm text-muted-foreground">{SITE.description}</p>
          <p className="mt-4 max-w-md text-xs text-muted-foreground">
            Editorial standard: every entry carries an evidence level (1–8) and a claim status. Allegations are
            never presented as established facts. Sample figures are illustrative and should be replaced with
            sourced official data.
          </p>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-semibold">Explore</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {MAIN_NAV.slice(1).map((i) => (
              <li key={i.href}>
                <Link href={i.href} className="hover:text-foreground">
                  {i.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-semibold">Statistics</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {STATS_NAV.map((i) => (
              <li key={i.href}>
                <Link href={i.href} className="hover:text-foreground">
                  {i.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t">
        <div className="container flex flex-col items-center justify-between gap-2 py-4 text-xs text-muted-foreground sm:flex-row">
          <span>© {new Date().getFullYear()} {SITE.name}. For research and public information.</span>
          <span>Neutral · Evidence-focused · Source-driven</span>
        </div>
      </div>
    </footer>
  );
}
