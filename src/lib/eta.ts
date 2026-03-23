import type { QueueEntry } from "@/types/db";

/**
 * Calculates estimated wait time in minutes for a given token.
 *
 * Formula: count of waiting/called patients with lower token_number
 *          × clinic avg_consult_minutes
 *
 * Deliberately simple for MVP — no ML, no weighting.
 */
export function calculateETA(
  entry: QueueEntry,
  allEntries: QueueEntry[],
  avgConsultMinutes: number
): number {
  const ahead = allEntries.filter(
    (e) =>
      (e.status === "waiting" || e.status === "called" || e.status === "in_consultation") &&
      e.token_number < entry.token_number
  );
  return ahead.length * avgConsultMinutes;
}

export function formatETA(minutes: number): string {
  if (minutes <= 0) return "Your turn soon";
  if (minutes < 60) return `~${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `~${h} hr` : `~${h} hr ${m} min`;
}
