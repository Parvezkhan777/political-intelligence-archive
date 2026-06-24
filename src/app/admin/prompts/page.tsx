import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { PromptManager } from "@/components/admin/prompt-manager";
import { Lock } from "lucide-react";

export const metadata: Metadata = { title: "Prompt Library" };
export const dynamic = "force-dynamic";

export default async function PromptsPage() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") {
    return (
      <div className="rounded-lg border border-dashed p-12 text-center">
        <Lock className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />
        <h1 className="font-serif text-xl font-bold">Admins only</h1>
        <p className="mt-1 text-sm text-muted-foreground">The prompt library is restricted to ADMIN accounts.</p>
      </div>
    );
  }
  return (
    <div>
      <h1 className="mb-1 font-serif text-2xl font-bold tracking-tight">Prompt Library</h1>
      <p className="mb-6 text-sm text-muted-foreground">Reusable prompts for research, timelines, profiles, relationship analysis, statistics, and article generation.</p>
      <PromptManager />
    </div>
  );
}
