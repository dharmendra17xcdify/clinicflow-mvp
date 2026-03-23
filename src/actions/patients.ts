"use server";

import { createClient } from "@/lib/supabase/server";
import { getSessionUser } from "@/lib/auth";
import type { Patient } from "@/types/db";

/**
 * Find a patient by phone, or create them if they don't exist.
 * Returns the patient record.
 */
export async function findOrCreatePatient(input: {
  phone: string;
  full_name: string;
  gender?: "male" | "female" | "other";
}): Promise<Patient> {
  const session = await getSessionUser();
  const supabase = await createClient();

  // Check if patient exists
  const { data: existing } = await supabase
    .from("patients")
    .select("*")
    .eq("clinic_id", session.clinicId)
    .eq("phone", input.phone)
    .single();

  if (existing) return existing;

  // Create new patient
  const { data, error } = await supabase
    .from("patients")
    .insert({
      clinic_id: session.clinicId,
      phone: input.phone,
      full_name: input.full_name,
      gender: input.gender,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function searchPatientsByPhone(phone: string): Promise<Patient[]> {
  const session = await getSessionUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("patients")
    .select("*")
    .eq("clinic_id", session.clinicId)
    .ilike("phone", `%${phone}%`)
    .order("created_at", { ascending: false })
    .limit(10);

  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getAllPatients(): Promise<Patient[]> {
  const session = await getSessionUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("patients")
    .select("*")
    .eq("clinic_id", session.clinicId)
    .order("full_name", { ascending: true });

  if (error) throw new Error(error.message);
  return data ?? [];
}
