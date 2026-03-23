import { getSessionUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { Sidebar } from "@/components/shared/Sidebar";
import { TopBar } from "@/components/shared/TopBar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSessionUser();
  const supabase = await createClient();

  const { data: clinic } = await supabase
    .from("clinics")
    .select("name")
    .eq("id", session.clinicId)
    .single();

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      <Sidebar role={session.role} clinicName={clinic?.name ?? "Clinic"} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <TopBar fullName={session.fullName} role={session.role} />
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}
