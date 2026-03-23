"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getSessionUser } from "@/lib/auth";

export async function recordPayment(input: {
  patientId: string;
  queueEntryId?: string;
  amount: number;
  mode: "cash" | "upi" | "card" | "online";
}) {
  const session = await getSessionUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("payments")
    .insert({
      clinic_id: session.clinicId,
      patient_id: input.patientId,
      queue_entry_id: input.queueEntryId ?? null,
      amount: input.amount,
      mode: input.mode,
      status: "paid",
    })
    .select()
    .single();

  if (error) throw new Error(error.message);

  revalidatePath("/dashboard/billing");
  return data;
}

export async function getTodayPayments() {
  const session = await getSessionUser();
  const supabase = await createClient();

  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

  const { data, error } = await supabase
    .from("payments")
    .select("*, patients(full_name, phone)")
    .eq("clinic_id", session.clinicId)
    .gte("created_at", `${today}T00:00:00`)
    .lte("created_at", `${today}T23:59:59`)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return data ?? [];
}
