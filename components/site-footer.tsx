import Link from "next/link";
import { Truck } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="border-t bg-muted/30">
      <div className="container flex flex-col items-center justify-between gap-4 py-8 text-sm text-muted-foreground md:flex-row">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Truck className="h-4 w-4" />
          </span>
          <span className="font-bold tracking-tight text-foreground">
            Shift<span className="text-primary">Saathi</span>
          </span>
        </div>
        <p className="text-center md:text-left">
          AI-powered moving cost estimator & planner for Pakistan.
        </p>
        <div className="flex items-center gap-4">
          <Link href="/estimate" className="hover:text-foreground">
            Estimate
          </Link>
          <Link href="/dashboard" className="hover:text-foreground">
            Dashboard
          </Link>
          <Link href="/login" className="hover:text-foreground">
            Log in
          </Link>
        </div>
      </div>
    </footer>
  );
}
