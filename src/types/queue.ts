import type { QueueEntry, Patient } from "./db";

export type QueueStatus =
  | "waiting"
  | "called"
  | "in_consultation"
  | "hold"
  | "completed"
  | "cancelled"
  | "skipped";

export type QueueSource = "walk_in" | "appointment";

export interface QueueEntryWithPatient extends QueueEntry {
  patients: Patient;
}

export interface QueueStats {
  total: number;
  waiting: number;
  completed: number;
  skipped: number;
  avgWaitMinutes: number;
  currentlyServing: string | null;
}
