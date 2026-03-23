import { getSessionUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const session = await getSessionUser();
  const supabase = await createClient();

  const { data: clinic } = await supabase
    .from("clinics")
    .select("*")
    .eq("id", session.clinicId)
    .single();

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-gray-900">Clinic Settings</h1>

      <div className="rounded-lg border border-gray-200 bg-white p-6 space-y-4">
        <div>
          <p className="text-xs font-medium text-gray-500">Clinic Name</p>
          <p className="text-sm font-medium text-gray-900">{clinic?.name}</p>
        </div>
        <div>
          <p className="text-xs font-medium text-gray-500">Slug (URL)</p>
          <p className="text-sm text-gray-700">{clinic?.slug}</p>
        </div>
        <div>
          <p className="text-xs font-medium text-gray-500">Avg. Consultation</p>
          <p className="text-sm text-gray-700">{clinic?.avg_consult_minutes} minutes</p>
        </div>
        <div>
          <p className="text-xs font-medium text-gray-500">Phone</p>
          <p className="text-sm text-gray-700">{clinic?.phone ?? "—"}</p>
        </div>
        <div>
          <p className="text-xs font-medium text-gray-500">Address</p>
          <p className="text-sm text-gray-700">{clinic?.address ?? "—"}</p>
        </div>
        <p className="text-xs text-gray-400">Edit settings directly in Supabase for now.</p>
      </div>
    </div>
  );
}
