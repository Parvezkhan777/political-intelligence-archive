import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { cn, formatDate } from "@/lib/utils";
import { Plus } from "lucide-react";

export const metadata: Metadata = { title: "Manage Articles" };
export const dynamic = "force-dynamic";

const STATUS_STYLE: Record<string, string> = {
  PUBLISHED: "bg-emerald-600 text-white",
  DRAFT: "bg-amber-500 text-white",
  IN_REVIEW: "bg-sky-600 text-white",
  ARCHIVED: "bg-zinc-500 text-white",
};

export default async function AdminArticlesPage() {
  const articles = await prisma.article.findMany({ orderBy: { updatedAt: "desc" }, take: 100, include: { author: true, category: true } }).catch(() => []);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold tracking-tight">Articles</h1>
          <p className="text-sm text-muted-foreground">Drafts, publishing, editing, and archiving.</p>
        </div>
        <Button asChild variant="accent"><Link href="/admin/articles/new"><Plus className="h-4 w-4" /> New article</Link></Button>
      </div>

      {articles.length === 0 ? (
        <p className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">No articles yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr><th className="px-3 py-2">Title</th><th className="px-3 py-2">Status</th><th className="px-3 py-2">Category</th><th className="px-3 py-2">Updated</th><th className="px-3 py-2"></th></tr>
            </thead>
            <tbody>
              {articles.map((a) => (
                <tr key={a.id} className="border-t">
                  <td className="px-3 py-2 font-medium">{a.title}{a.featured && <span className="ml-2 rounded bg-accent/15 px-1 text-[10px] text-accent">Featured</span>}</td>
                  <td className="px-3 py-2"><span className={cn("rounded px-1.5 py-0.5 text-[10px] font-semibold", STATUS_STYLE[a.status])}>{a.status}</span></td>
                  <td className="px-3 py-2 text-muted-foreground">{a.category?.name ?? "—"}</td>
                  <td className="px-3 py-2 text-xs text-muted-foreground">{formatDate(a.updatedAt)}</td>
                  <td className="px-3 py-2 text-right"><Link href={`/admin/articles/${a.id}`} className="text-accent hover:underline">Edit</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
