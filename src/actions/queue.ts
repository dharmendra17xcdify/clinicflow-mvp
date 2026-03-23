"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getSessionUser } from "@/lib/auth";
import { getNextTokenNumber, buildTokenDisplay } from "@/lib/token";
import { todayIST } from "@/lib/utils";

export async function addToQueue(input: {
  patientId: string;
  source: "walk_in" | "appointment";
  appointmentId?: string;
  priority?: number;
}) {
  const session = await getSessionUser();
  const supabase = await createClient();
  const today = todayIST();

  const tokenNumber = await getNextTokenNumber(session.clinicId, today);
  const tokenDisplay = buildTokenDisplay("A", tokenNumber);

  const { data, error } = await supabase
    .from("queue_entries")
    .insert({
      clinic_id: session.clinicId,
      patient_id: input.patientId,
      appointment_id: input.appointmentId ?? null,
      queue_date: today,
      token_prefix: "A",
      token_number: tokenNumber,
      token_display: tokenDisplay,
      source: input.source,
      priority: input.priority ?? 0,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);

  revalidatePath("/dashboard/queue");
  return data;
}

export async function callNext() {
  const session = await getSessionUser();
  const supabase = await createClient();
  const today = todayIST();

  // Find next waiting entry
  const { data: next } = await supabase
    .from("queue_entries")
    .select("id")
    .eq("clinic_id", session.clinicId)
    .eq("queue_date", today)
    .eq("status", "waiting")
    .order("priority", { ascending: false })
    .order("token_number", { ascending: true })
    .limit(1)
    .single();

  if (!next) return null;

  const { data, error } = await supabase
    .from("queue_entries")
    .update({ status: "called", called_at: new Date().toISOString() })
    .eq("id", next.id)
    .select()
    .single();

  if (error) throw new Error(error.message);

  revalidatePath("/dashboard/queue");
  revalidatePath("/doctor/queue");
  return data;
}

export async function startConsultation(entryId: string) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("queue_entries")
    .update({ status: "in_consultation" })
    .eq("id", entryId);

  if (error) throw new Error(error.message);

  revalidatePath("/dashboard/queue");
  revalidatePath("/doctor/queue");
}

export async function completeEntry(entryId: string) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("queue_entries")
    .update({ status: "completed", completed_at: new Date().toISOString() })
    .eq("id", entryId);

  if (error) throw new Error(error.message);

  revalidatePath("/dashboard/queue");
  revalidatePath("/doctor/queue");
}

export async function holdEntry(entryId: string) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("queue_entries")
    .update({ status: "hold" })
    .eq("id", entryId);

  if (error) throw new Error(error.message);
  revalidatePath("/dashboard/queue");
}

export async function resumeEntry(entryId: string) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("queue_entries")
    .update({ status: "waiting" })
    .eq("id", entryId);

  if (error) throw new Error(error.message);
  revalidatePath("/dashboard/queue");
}

export async function skipEntry(entryId: string) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("queue_entries")
    .update({ status: "skipped" })
    .eq("id", entryId);

  if (error) throw new Error(error.message);
  revalidatePath("/dashboard/queue");
}

export async function cancelEntry(entryId: string) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("queue_entries")
    .update({ status: "cancelled" })
    .eq("id", entryId);

  if (error) throw new Error(error.message);
  revalidatePath("/dashboard/queue");
}
