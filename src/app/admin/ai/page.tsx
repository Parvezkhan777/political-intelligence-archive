import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { AICommandCenter } from "@/components/admin/ai-command-center";
import { Lock } from "lucide-react";

export const metadata: Metadata = { title: "AI Command Center" };
export const dynamic = "force-dynamic";

export default async function AdminAIPage() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") {
    return (
      <div className="rounded-lg border border-dashed p-12 text-center">
        <Lock className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />
        <h1 className="font-serif text-xl font-bold">Admins only</h1>
        <p className="mt-1 text-sm text-muted-foreground">AI features are restricted to ADMIN accounts.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4">
        <h1 className="font-serif text-2xl font-bold tracking-tight">AI Command Center</h1>
        <p className="text-sm text-muted-foreground">Claude-powered research & draft generation. Drafts require approval before publishing.</p>
      </div>
      <AICommandCenter />
    </div>
  );
}
