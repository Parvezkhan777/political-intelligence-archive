import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { ArticleEditor } from "@/components/admin/article-editor";

export const metadata: Metadata = { title: "Edit Article" };
export const dynamic = "force-dynamic";

export default async function EditArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [article, categories] = await Promise.all([
    prisma.article.findUnique({ where: { id } }).catch(() => null),
    prisma.category.findMany({ orderBy: { name: "asc" } }).catch(() => []),
  ]);
  if (!article) notFound();

  return (
    <div>
      <h1 className="mb-6 font-serif text-2xl font-bold tracking-tight">Edit Article</h1>
      <ArticleEditor
        categories={categories}
        initial={{
          id: article.id,
          title: article.title,
          slug: article.slug,
          summary: article.summary ?? "",
          content: article.content,
          status: article.status,
          featured: article.featured,
          evidenceLevel: article.evidenceLevel,
          claimStatus: article.claimStatus,
          categoryId: article.categoryId,
        }}
      />
    </div>
  );
}
