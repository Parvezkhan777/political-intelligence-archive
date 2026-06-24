import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { ArticleEditor } from "@/components/admin/article-editor";

export const metadata: Metadata = { title: "New Article" };
export const dynamic = "force-dynamic";

export default async function NewArticlePage() {
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" } }).catch(() => []);
  return (
    <div>
      <h1 className="mb-6 font-serif text-2xl font-bold tracking-tight">New Article</h1>
      <ArticleEditor categories={categories} />
    </div>
  );
}
