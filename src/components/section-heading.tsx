import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function SectionHeading({
  kicker,
  title,
  description,
  href,
  hrefLabel = "View all",
  className,
}: {
  kicker?: string;
  title: string;
  description?: string;
  href?: string;
  hrefLabel?: string;
  className?: string;
}) {
  return (
    <div className={cn("section-rule flex items-end justify-between gap-4", className)}>
      <div>
        {kicker && (
          <div className="mb-1 text-xs font-semibold uppercase tracking-widest text-accent">{kicker}</div>
        )}
        <h2 className="font-serif text-2xl font-bold tracking-tight">{title}</h2>
        {description && <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{description}</p>}
      </div>
      {href && (
        <Link href={href} className="hidden shrink-0 items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground sm:flex">
          {hrefLabel} <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}
