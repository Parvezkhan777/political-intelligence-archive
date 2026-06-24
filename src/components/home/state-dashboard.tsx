"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import type { StateDatum } from "@/lib/queries";
import { cn, formatNumber } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { MapPin, Building2, Users, FileWarning } from "lucide-react";

// react-simple-maps relies on the DOM; load it only on the client.
const ComposableMap = dynamic(() => import("react-simple-maps").then((m) => m.ComposableMap), { ssr: false });
const Geographies = dynamic(() => import("react-simple-maps").then((m) => m.Geographies), { ssr: false });
const Geography = dynamic(() => import("react-simple-maps").then((m) => m.Geography), { ssr: false });

// A widely-used India states TopoJSON. Override with NEXT_PUBLIC_INDIA_TOPOJSON.
const GEO_URL =
  process.env.NEXT_PUBLIC_INDIA_TOPOJSON ||
  "https://raw.githubusercontent.com/deldersveld/topojson/master/countries/india/india-states.json";

const METRICS: { key: string; label: string; unit: string; higherIsBetter: boolean }[] = [
  { key: "state_crime_rate", label: "Crime rate", unit: "per 100k", higherIsBetter: false },
  { key: "state_literacy", label: "Literacy", unit: "%", higherIsBetter: true },
  { key: "state_per_capita", label: "Per-capita income", unit: "₹ '000", higherIsBetter: true },
  { key: "state_pending_cases", label: "Pending court cases", unit: "lakh", higherIsBetter: false },
];

const ALIASES: Record<string, string> = {
  orissa: "odisha",
  uttaranchal: "uttarakhand",
  pondicherry: "puducherry",
  "nct of delhi": "delhi",
};

function norm(name: string) {
  const n = name.toLowerCase().trim();
  return ALIASES[n] ?? n;
}

function colorFor(t: number) {
  // light indigo -> deep archival blue
  const from = [224, 231, 255];
  const to = [30, 58, 138];
  const c = from.map((f, i) => Math.round(f + (to[i] - f) * t));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}

export function StateDashboard({ states }: { states: StateDatum[] }) {
  const [metricKey, setMetricKey] = React.useState(METRICS[0].key);
  const [selectedCode, setSelectedCode] = React.useState<string | null>(states[0]?.code ?? null);

  const byName = React.useMemo(() => new Map(states.map((s) => [norm(s.name), s])), [states]);
  const metric = METRICS.find((m) => m.key === metricKey)!;
  const values = states.map((s) => s.metrics[metricKey]).filter((v) => typeof v === "number");
  const min = values.length ? Math.min(...values) : 0;
  const max = values.length ? Math.max(...values) : 1;
  const selected = states.find((s) => s.code === selectedCode) ?? null;

  function fillForState(s: StateDatum | undefined) {
    if (!s) return "hsl(var(--muted))";
    const v = s.metrics[metricKey];
    if (typeof v !== "number" || max === min) return "hsl(var(--muted))";
    return colorFor((v - min) / (max - min));
  }

  if (states.length === 0) {
    return <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">No state data yet. Run the seed script.</p>;
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-muted-foreground">Colour states by:</span>
        {METRICS.map((m) => (
          <button
            key={m.key}
            onClick={() => setMetricKey(m.key)}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
              metricKey === m.key ? "border-accent bg-accent text-accent-foreground" : "hover:bg-accent/10"
            )}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Map */}
        <div className="lg:col-span-2">
          <div className="overflow-hidden rounded-lg border bg-card">
            <ComposableMap
              projection="geoMercator"
              projectionConfig={{ center: [82, 22], scale: 950 }}
              style={{ width: "100%", height: "auto" }}
            >
              <Geographies geography={GEO_URL}>
                {({ geographies }: { geographies: { rsmKey: string; properties: Record<string, string> }[] }) =>
                  geographies.map((geo: { rsmKey: string; properties: Record<string, string> }) => {
                    const name = geo.properties.NAME_1 || geo.properties.st_nm || geo.properties.name || "";
                    const datum = byName.get(norm(name));
                    const isSelected = datum && datum.code === selectedCode;
                    return (
                      <Geography
                        key={geo.rsmKey}
                        geography={geo}
                        onClick={() => datum && setSelectedCode(datum.code)}
                        style={{
                          default: {
                            fill: fillForState(datum),
                            stroke: "hsl(var(--background))",
                            strokeWidth: isSelected ? 1.5 : 0.5,
                            outline: "none",
                          },
                          hover: { fill: "hsl(var(--accent))", outline: "none", cursor: "pointer" },
                          pressed: { fill: "hsl(var(--accent))", outline: "none" },
                        }}
                      />
                    );
                  })
                }
              </Geographies>
            </ComposableMap>
          </div>
          <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
            <span>Low</span>
            <div className="h-2 flex-1 rounded-full" style={{ background: `linear-gradient(to right, ${colorFor(0)}, ${colorFor(1)})` }} />
            <span>High</span>
            <span className="ml-2">{metric.label} ({metric.unit})</span>
          </div>
        </div>

        {/* Selected state panel */}
        <div>
          {selected ? (
            <div className="rounded-lg border bg-card p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-xl font-bold">{selected.name}</h3>
                <span className="rounded bg-secondary px-2 py-0.5 font-mono text-xs">{selected.code}</span>
              </div>
              <dl className="mt-4 space-y-3 text-sm">
                <Row icon={<MapPin className="h-4 w-4" />} label="Capital" value={selected.capital ?? "—"} />
                <Row icon={<Building2 className="h-4 w-4" />} label="Region" value={selected.region ?? "—"} />
                <Row
                  icon={<Users className="h-4 w-4" />}
                  label="Population"
                  value={selected.population ? formatNumber(selected.population) : "—"}
                />
                <Row icon={<FileWarning className="h-4 w-4" />} label="Tracked events" value={String(selected.eventCount)} />
              </dl>
              <div className="mt-4 grid grid-cols-2 gap-2">
                {METRICS.map((m) => (
                  <div key={m.key} className="rounded-md border bg-muted/40 p-2">
                    <div className="text-[10px] text-muted-foreground">{m.label}</div>
                    <div className="font-bold tabular-nums">
                      {typeof selected.metrics[m.key] === "number" ? formatNumber(selected.metrics[m.key]) : "—"}
                      <span className="ml-1 text-[10px] font-normal text-muted-foreground">{m.unit}</span>
                    </div>
                  </div>
                ))}
              </div>
              <Button asChild variant="outline" size="sm" className="mt-4 w-full">
                <Link href={`/stats/states?state=${selected.code}`}>View full state profile</Link>
              </Button>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Select a state.</p>
          )}
        </div>
      </div>

      {/* Reliable clickable tile grid (also works if the map fails to load) */}
      <div className="mt-6 grid grid-cols-3 gap-1.5 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-9">
        {states.map((s) => (
          <button
            key={s.code}
            onClick={() => setSelectedCode(s.code)}
            title={s.name}
            className={cn(
              "rounded-md border px-1 py-2 text-center transition-colors",
              s.code === selectedCode ? "border-accent bg-accent/10" : "hover:bg-accent/5"
            )}
            style={{ borderLeftColor: fillForState(s), borderLeftWidth: 3 }}
          >
            <div className="font-mono text-xs font-bold">{s.code}</div>
            <div className="truncate text-[10px] text-muted-foreground">{s.name}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

function Row({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <dt className="flex items-center gap-2 text-muted-foreground">
        {icon} {label}
      </dt>
      <dd className="font-medium">{value}</dd>
    </div>
  );
}
