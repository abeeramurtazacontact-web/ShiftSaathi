import type { Metadata } from "next";
import Link from "next/link";

import { AdminConsole } from "@/components/admin-console";
import { AuthForm } from "@/components/auth-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { fetchAdminDashboardData, getAdminSession } from "@/lib/data";

export const metadata: Metadata = {
  title: "Admin Moderation — ShiftSaathi",
  description: "Moderation console for ShiftSaathi administrators.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getAdminSession();

  if (!session.configured) {
    return (
      <div className="container max-w-lg py-16">
        <Card>
          <CardHeader>
            <CardTitle>Admin unavailable</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground">
            <p>
              Supabase environment variables are not configured in this environment yet.
              Public tools continue to work without an account.
            </p>
            <Button asChild variant="outline">
              <Link href="/">Back to home</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!session.userEmail) {
    return (
      <div className="container max-w-md py-16">
        <Card className="overflow-hidden">
          <div className="brand-bar ta-strip-thin w-full" />
          <CardHeader>
            <p className="text-xs font-bold uppercase tracking-wider text-success">
              Admin access only
            </p>
            <CardTitle className="display-heading text-2xl">
              Sign in to moderate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <AuthForm mode="login" next="/admin" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!session.isAdmin) {
    return (
      <div className="container max-w-lg py-16">
        <Card>
          <CardHeader>
            <CardTitle>Not authorized</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground">
            <p>
              Signed in as <span className="font-medium text-foreground">{session.userEmail}</span>,
              which is not listed in the <code>public.admins</code> allowlist.
            </p>
            <Button asChild variant="outline">
              <Link href="/">Back to home</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const data = await fetchAdminDashboardData();

  return (
    <div className="container max-w-5xl py-10 md:py-14">
      <AdminConsole
        email={session.userEmail}
        initialQuotes={data.quotes}
        initialRateCards={data.rateCards}
        initialApplications={data.applications}
      />
    </div>
  );
}
