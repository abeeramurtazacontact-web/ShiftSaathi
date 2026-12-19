import Link from "next/link";
import { redirect } from "next/navigation";
import { Truck } from "lucide-react";

import { AuthForm } from "@/components/auth-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Sign up — ShiftSaathi" };

export default async function SignupPage({
  searchParams,
}: {
  searchParams: { next?: string };
}) {
  const next = searchParams.next || "/dashboard";

  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) redirect(next);
  } catch {
    // Supabase not configured — show the form anyway.
  }

  return (
    <div className="container flex max-w-md flex-col items-center py-12 md:py-20">
      <Link href="/" className="mb-6 flex items-center gap-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-soft">
          <Truck className="h-5 w-5" />
        </span>
        <span className="text-xl font-extrabold tracking-tight">
          Shift<span className="text-primary">Saathi</span>
        </span>
      </Link>
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="text-2xl font-extrabold tracking-tight">Create your account</CardTitle>
          <p className="text-sm text-muted-foreground">
            Save multiple estimates and revisit your moving plans anytime.
          </p>
        </CardHeader>
        <CardContent>
          <AuthForm mode="signup" next={next} />
        </CardContent>
      </Card>
    </div>
  );
}
