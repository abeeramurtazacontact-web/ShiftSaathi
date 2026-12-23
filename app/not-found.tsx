import Link from "next/link";
import { MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="container flex min-h-[60vh] max-w-xl flex-col items-center justify-center py-16 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-foreground">
        <MapPin className="h-6 w-6" />
      </span>
      <h1 className="display-heading mt-5 text-4xl text-foreground">Page not found</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        The route or page you opened does not exist. Try starting a fresh estimate instead.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button asChild variant="accent">
          <Link href="/estimate">Estimate a move</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/cost">Browse routes</Link>
        </Button>
      </div>
    </div>
  );
}
