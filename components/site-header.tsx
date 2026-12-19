import { HeaderBar } from "@/components/header-bar";
import { createClient } from "@/lib/supabase/server";

export async function SiteHeader() {
  let email: string | null = null;
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    email = user?.email ?? null;
  } catch {
    // Supabase not configured yet — render unauthenticated header.
  }

  return <HeaderBar email={email} />;
}
