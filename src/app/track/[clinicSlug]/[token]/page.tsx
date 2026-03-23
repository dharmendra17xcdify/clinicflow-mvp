import { createServiceClient } from "@/lib/supabase/server";
import { calculateETA, formatETA } from "@/lib/eta";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { QueueEntry } from "@/types/db";
import type { QueueStatus } from "@/types/queue";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ clinicSlug: string; token: string }>;
}

export default async function TrackPage({ params }: Props) {
  const { clinicSlug, token } = await params;
  const supabase = createServiceClient();

  // Find clinic
  const { data: clinic } = await supabase
    .from("clinics")
    .select("id, name, avg_consult_minutes")
    .eq("slug", clinicSlug)
    .single();

  if (!clinic) {
    return <ErrorState message="Clinic not found" />;
  }

  // Decode token display (e.g. "A-7" from URL "A-7")
  const tokenDisplay = decodeURIComponent(token);
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

  // Find this token's entry
  const { data: entry } = await supabase
    .from("queue_entries")
    .select("*, patients(full_name)")
    .eq("clinic_id", clinic.id)
    .eq("queue_date", today)
    .eq("token_display", tokenDisplay)
    .single();

  if (!entry) {
    return <ErrorState message="Token not found for today" />;
  }

  // Get all today's entries to compute ETA
  const { data: allEntries } = await supabase
    .from("queue_entries")
    .select("*")
    .eq("clinic_id", clinic.id)
    .eq("queue_date", today);

  const currentlyServing = (allEntries ?? []).find(
    (e: QueueEntry) => e.status === "in_consultation" || e.status === "called"
  );

  const eta = calculateETA(
    entry as QueueEntry,
    (allEntries ?? []) as QueueEntry[],
    clinic.avg_consult_minutes
  );

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center">
          <p className="text-sm font-medium text-gray-500">{clinic.name}</p>
          <h1 className="mt-1 text-4xl font-bold text-indigo-700">{entry.token_display}</h1>
          <p className="mt-1 text-sm text-gray-600">
            {(entry as any).patients?.full_name}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">Your Status</span>
            <StatusBadge status={entry.status as QueueStatus} />
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">Now Serving</span>
            <span className="text-sm font-semibold text-gray-800">
              {currentlyServing?.token_display ?? "—"}
            </span>
          </div>

          {entry.status === "waiting" && (
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">Est. Wait</span>
              <span className="text-sm font-semibold text-indigo-700">
                {formatETA(eta)}
              </span>
            </div>
          )}

          {entry.status === "called" && (
            <div className="rounded-lg bg-blue-50 p-3 text-center text-sm font-medium text-blue-700">
              Please proceed to the doctor&apos;s room
            </div>
          )}

          {entry.status === "in_consultation" && (
            <div className="rounded-lg bg-indigo-50 p-3 text-center text-sm font-medium text-indigo-700">
              Currently with the doctor
            </div>
          )}

          {entry.status === "completed" && (
            <div className="rounded-lg bg-green-50 p-3 text-center text-sm font-medium text-green-700">
              Consultation complete. Thank you!
            </div>
          )}
        </div>

        <p className="text-center text-xs text-gray-400">
          Refresh this page to see live updates
        </p>
      </div>
    </div>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <p className="text-lg font-medium text-gray-700">{message}</p>
        <p className="mt-2 text-sm text-gray-400">Check your token slip or ask the receptionist</p>
      </div>
    </div>
  );
}
