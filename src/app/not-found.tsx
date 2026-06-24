import Link from "next/link";
import { FileQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="container flex min-h-[60vh] flex-col items-center justify-center text-center">
      <FileQuestion className="mb-4 h-12 w-12 text-muted-foreground" />
      <h1 className="font-serif text-3xl font-bold">Not found</h1>
      <p className="mt-2 max-w-md text-muted-foreground">
        This entry isn’t in the archive — it may have been moved, merged, or never existed.
      </p>
      <div className="mt-6 flex gap-3">
        <Button asChild><Link href="/">Back to dashboard</Link></Button>
        <Button asChild variant="outline"><Link href="/search">Search the archive</Link></Button>
      </div>
    </div>
  );
}
