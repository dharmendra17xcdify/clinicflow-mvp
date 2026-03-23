import { createClient } from "@/lib/supabase/server";

/**
 * Returns the next token number for a clinic on a given date.
 * Uses a DB query to get max(token_number) + 1.
 */
export async function getNextTokenNumber(
  clinicId: string,
  queueDate: string
): Promise<number> {
  const supabase = await createClient();

  const { data } = await supabase
    .from("queue_entries")
    .select("token_number")
    .eq("clinic_id", clinicId)
    .eq("queue_date", queueDate)
    .order("token_number", { ascending: false })
    .limit(1)
    .single();

  return data ? data.token_number + 1 : 1;
}

/**
 * Builds the display string for a token, e.g. "A-7"
 */
export function buildTokenDisplay(prefix: string, number: number): string {
  return `${prefix}-${number}`;
}
