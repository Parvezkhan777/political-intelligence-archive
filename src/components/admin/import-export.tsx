"use client";

import * as React from "react";
import { Download, Upload, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const EXPORT_TYPES = ["events", "people", "organizations", "articles", "sources", "relationships"];
const IMPORT_TYPES = ["events", "people", "organizations", "articles"];

export function ImportExport() {
  const [impType, setImpType] = React.useState("events");
  const [impFormat, setImpFormat] = React.useState("csv");
  const [impData, setImpData] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [result, setResult] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  async function runImport() {
    setBusy(true); setError(null); setResult(null);
    const res = await fetch("/api/import", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: impType, format: impFormat, data: impData }) });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) setError(data.error ?? "Import failed.");
    else { setResult(`Imported ${data.drafted} record(s) as pending drafts. Review them under Drafts.`); setImpData(""); }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      {/* Export */}
      <section>
        <h2 className="mb-3 flex items-center gap-2 font-serif text-lg font-bold"><Download className="h-4 w-4" /> Export</h2>
        <p className="mb-4 text-sm text-muted-foreground">Download archive data as CSV or JSON.</p>
        <div className="space-y-2 rounded-lg border bg-card p-4">
          {EXPORT_TYPES.map((t) => (
            <div key={t} className="flex items-center justify-between gap-2 border-b py-2 last:border-0">
              <span className="text-sm font-medium capitalize">{t}</span>
              <div className="flex gap-2">
                <a href={`/api/export?type=${t}&format=csv`} className="rounded-md border px-2 py-1 text-xs hover:bg-accent/10">CSV</a>
                <a href={`/api/export?type=${t}&format=json`} className="rounded-md border px-2 py-1 text-xs hover:bg-accent/10">JSON</a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Import */}
      <section>
        <h2 className="mb-3 flex items-center gap-2 font-serif text-lg font-bold"><Upload className="h-4 w-4" /> Import</h2>
        <p className="mb-4 text-sm text-muted-foreground">Imported records become <strong>pending drafts</strong> for review — never published directly.</p>
        <div className="space-y-3 rounded-lg border bg-card p-4">
          <div className="flex gap-2">
            <select value={impType} onChange={(e) => setImpType(e.target.value)} className="h-9 flex-1 rounded-md border border-input bg-transparent px-2 text-sm capitalize">
              {IMPORT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <select value={impFormat} onChange={(e) => setImpFormat(e.target.value)} className="h-9 rounded-md border border-input bg-transparent px-2 text-sm">
              <option value="csv">CSV</option>
              <option value="json">JSON</option>
              <option value="markdown">Markdown</option>
            </select>
          </div>
          <textarea
            value={impData}
            onChange={(e) => setImpData(e.target.value)}
            rows={8}
            placeholder={impFormat === "csv" ? "title,description,category,year\n2G Spectrum,...,CORRUPTION,2008" : impFormat === "json" ? '[{"title":"...","description":"...","category":"CORRUPTION","year":2008}]' : "# Article title\n\nMarkdown body…"}
            className="w-full resize-y rounded-md border border-input bg-transparent px-3 py-2 font-mono text-xs"
          />
          <Button onClick={runImport} disabled={busy || !impData.trim()}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />} Import as drafts</Button>
          {result && <p className="rounded-md border border-emerald-500/40 bg-emerald-500/5 p-2 text-sm text-emerald-700 dark:text-emerald-400">{result}</p>}
          {error && <p className="rounded-md border border-destructive/40 bg-destructive/5 p-2 text-sm text-destructive">{error}</p>}
        </div>
      </section>
    </div>
  );
}
