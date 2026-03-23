import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import type { SessionUser } from "@/types/auth";

/**
 * Returns the current session user with clinic_id and role.
 * Redirects to /login if not authenticated.
 */
export async function getSessionUser(): Promise<SessionUser> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("users")
    .select("clinic_id, role, full_name")
    .eq("id", user.id)
    .single();

  if (!profile?.clinic_id) redirect("/login");

  return {
    id: user.id,
    email: user.email,
    clinicId: profile.clinic_id,
    role: profile.role,
    fullName: profile.full_name,
  };
}
