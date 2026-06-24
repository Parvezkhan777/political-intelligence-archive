import type { Metadata } from "next";
import { ImportExport } from "@/components/admin/import-export";

export const metadata: Metadata = { title: "Import / Export" };

export default function ImportExportPage() {
  return (
    <div>
      <h1 className="mb-1 font-serif text-2xl font-bold tracking-tight">Import / Export</h1>
      <p className="mb-6 text-sm text-muted-foreground">Move data in and out of the archive. Supports CSV, JSON, and Markdown.</p>
      <ImportExport />
    </div>
  );
}
