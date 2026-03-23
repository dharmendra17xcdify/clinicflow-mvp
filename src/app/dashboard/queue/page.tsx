import { getSessionUser } from "@/lib/auth";
import { getTodayQueue } from "@/lib/queue";
import { createClient } from "@/lib/supabase/server";
import { AddPatientForm } from "@/components/queue/AddPatientForm";
import { QueueTable } from "@/components/queue/QueueTable";

export const dynamic = "force-dynamic";

export default async function QueuePage() {
  const session = await getSessionUser();
  const supabase = await createClient();

  const [queue, { data: clinic }] = await Promise.all([
    getTodayQueue(session.clinicId),
    supabase.from("clinics").select("slug").eq("id", session.clinicId).single(),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">Today&apos;s Queue</h1>
        <AddPatientForm />
      </div>
      <QueueTable entries={queue} clinicSlug={clinic?.slug ?? ""} />
    </div>
  );
}
