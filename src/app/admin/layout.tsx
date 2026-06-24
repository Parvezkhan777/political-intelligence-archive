import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, hasRole } from "@/lib/auth";
import { ADMIN_NAV } from "@/lib/constants";
import { ShieldHalf, Lock } from "lucide-react";

const ADMIN_ONLY = new Set(["/admin/ai", "/admin/prompts", "/admin/import-export"]);

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user || !hasRole(session.user.role, "EDITOR")) {
    redirect("/auth/signin?callbackUrl=/admin");
  }
  const isAdmin = session.user.role === "ADMIN";

  return (
    <div className="container py-6">
      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
        <aside className="lg:sticky lg:top-20 lg:h-fit">
          <div className="mb-4 flex items-center gap-2 font-serif text-lg font-bold">
            <ShieldHalf className="h-5 w-5 text-accent" /> Workspace
          </div>
          <div className="mb-3 rounded-md bg-secondary px-3 py-2 text-xs">
            Signed in as <span className="font-semibold">{session.user.email}</span>
            <span className="mt-0.5 block text-muted-foreground">Role: {session.user.role}</span>
          </div>
          <nav className="space-y-1">
            {ADMIN_NAV.map((item) => {
              const locked = ADMIN_ONLY.has(item.href) && !isAdmin;
              return locked ? (
                <span key={item.href} className="flex cursor-not-allowed items-center justify-between rounded-md px-3 py-2 text-sm text-muted-foreground/50">
                  {item.title} <Lock className="h-3 w-3" />
                </span>
              ) : (
                <Link key={item.href} href={item.href} className="block rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-accent/10 hover:text-foreground">
                  {item.title}
                </Link>
              );
            })}
          </nav>
          <p className="mt-4 px-3 text-[11px] text-muted-foreground">
            AI features and the prompt library are restricted to ADMIN accounts.
          </p>
        </aside>

        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
