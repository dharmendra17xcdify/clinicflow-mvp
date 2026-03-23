"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getSessionUser } from "@/lib/auth";
import { addToQueue } from "@/actions/queue";

export async function createAppointment(input: {
  patientId: string;
  appointmentDate: string;
  slotTime?: string;
  notes?: string;
}) {
  const session = await getSessionUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("appointments")
    .insert({
      clinic_id: session.clinicId,
      patient_id: input.patientId,
      appointment_date: input.appointmentDate,
      slot_time: input.slotTime ?? null,
      notes: input.notes ?? null,
      status: "booked",
    })
    .select()
    .single();

  if (error) throw new Error(error.message);

  revalidatePath("/dashboard/appointments");
  return data;
}

export async function cancelAppointment(appointmentId: string) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("appointments")
    .update({ status: "cancelled" })
    .eq("id", appointmentId);

  if (error) throw new Error(error.message);
  revalidatePath("/dashboard/appointments");
}

/**
 * Mark appointment as arrived and add to today's queue.
 */
export async function markArrived(appointmentId: string, patientId: string) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("appointments")
    .update({ status: "arrived" })
    .eq("id", appointmentId);

  if (error) throw new Error(error.message);

  const entry = await addToQueue({
    patientId,
    source: "appointment",
    appointmentId,
  });

  revalidatePath("/dashboard/appointments");
  revalidatePath("/dashboard/queue");
  return entry;
}

export async function getTodayAppointments() {
  const session = await getSessionUser();
  const supabase = await createClient();

  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

  const { data, error } = await supabase
    .from("appointments")
    .select("*, patients(*)")
    .eq("clinic_id", session.clinicId)
    .eq("appointment_date", today)
    .order("slot_time", { ascending: true, nullsFirst: false });

  if (error) throw new Error(error.message);
  return data ?? [];
}
