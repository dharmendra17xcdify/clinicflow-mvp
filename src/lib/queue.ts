import { createClient } from "@/lib/supabase/server";
import { todayIST } from "@/lib/utils";
import type { QueueEntryWithPatient, QueueStats } from "@/types/queue";

/**
 * Fetch today's queue for a clinic, sorted by priority desc then token_number asc.
 */
export async function getTodayQueue(clinicId: string): Promise<QueueEntryWithPatient[]> {
  const supabase = await createClient();
  const today = todayIST();

  const { data, error } = await supabase
    .from("queue_entries")
    .select("*, patients(*)")
    .eq("clinic_id", clinicId)
    .eq("queue_date", today)
    .order("priority", { ascending: false })
    .order("token_number", { ascending: true });

  if (error) throw error;
  return (data ?? []) as unknown as QueueEntryWithPatient[];
}

/**
 * Get the next waiting patient to call.
 */
export async function getNextWaiting(clinicId: string) {
  const supabase = await createClient();
  const today = todayIST();

  const { data, error } = await supabase
    .from("queue_entries")
    .select("*, patients(*)")
    .eq("clinic_id", clinicId)
    .eq("queue_date", today)
    .eq("status", "waiting")
    .order("priority", { ascending: false })
    .order("token_number", { ascending: true })
    .limit(1)
    .single();

  if (error && error.code !== "PGRST116") throw error;
  return data as unknown as QueueEntryWithPatient | null;
}

/**
 * Compute basic stats for today's queue.
 */
export function computeQueueStats(entries: QueueEntryWithPatient[]): QueueStats {
  const total = entries.length;
  const waiting = entries.filter((e) => e.status === "waiting").length;
  const completed = entries.filter((e) => e.status === "completed").length;
  const skipped = entries.filter((e) => e.status === "skipped").length;

  const consultTimes = entries
    .filter((e) => e.status === "completed" && e.called_at && e.completed_at)
    .map((e) => {
      const start = new Date(e.called_at!).getTime();
      const end = new Date(e.completed_at!).getTime();
      return (end - start) / 60000;
    });

  const avgWaitMinutes =
    consultTimes.length > 0
      ? Math.round(consultTimes.reduce((a, b) => a + b, 0) / consultTimes.length)
      : 0;

  const inConsult = entries.find((e) => e.status === "in_consultation");
  const called = entries.find((e) => e.status === "called");
  const currentlyServing = inConsult?.token_display ?? called?.token_display ?? null;

  return { total, waiting, completed, skipped, avgWaitMinutes, currentlyServing };
}
