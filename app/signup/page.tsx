import Link from "next/link";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { Truck } from "lucide-react";

import { AuthForm } from "@/components/auth-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";
import { translate, type Lang } from "@/lib/i18n";

export const metadata = { title: "Sign up — ShiftSaathi" };

export default async function SignupPage({
  searchParams,
}: {
  searchParams: { next?: string };
}) {
  const next = searchParams.next || "/dashboard";
  const lang: Lang = cookies().get("lang")?.value === "ur" ? "ur" : "en";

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
        <span className="display-heading text-xl font-semibold tracking-tight">
          Shift<span className="text-primary">Saathi</span>
        </span>
      </Link>
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="display-heading text-2xl font-semibold tracking-tight">
            {translate(lang, "auth.createTitle")}
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            {translate(lang, "auth.signupSub")}
          </p>
        </CardHeader>
        <CardContent>
          <AuthForm mode="signup" next={next} />
        </CardContent>
      </Card>
    </div>
  );
}
